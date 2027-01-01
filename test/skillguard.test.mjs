import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {scanProject,validateLock,compareLocks,skillPaths,LOCK} from '../tools/skillguard.mjs';
const script=fileURLToPath(new URL('../tools/skillguard.mjs',import.meta.url));
function project(t){
 const root=mkdtempSync(join(tmpdir(),'lumi-guard-'));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const write=(path,text)=>{const target=join(root,path);mkdirSync(dirname(target),{recursive:true});writeFileSync(target,text);};
 const cli=(...args)=>spawnSync(process.execPath,[script,...args,'--project',root],{encoding:'utf8'});
 return {root,write,cli};
}
test('inventories multiple agent roots and all supporting files without executing anything',t=>{
 const {root,write}=project(t);
 write('.agents/skills/example/SKILL.md','example\n');
 write('.agents/skills/example/scripts/task.js','throw Error("must never execute");');
 write('.claude/skills/team/SKILL.md','team\n');
 write('skills/local/SKILL.md','local\n');
 write('unrelated-secret.txt','never included');
 const lock=scanProject(root);
 assert.deepEqual(lock.roots,['.agents/skills','.claude/skills','skills']);
 assert.equal(lock.files.length,4);assert.equal(skillPaths(lock).length,3);
 assert.ok(lock.files.every(f=>/^[a-f0-9]{64}$/.test(f.sha256)));
 assert.deepEqual(lock,scanProject(root));assert.equal(validateLock(lock),lock);
});
test('detects new root, added, removed and changed companion files',t=>{
 const {root,write}=project(t);
 write('skills/example/SKILL.md','original');
 write('skills/example/reference.md','original reference');
 write('skills/example/remove.txt','old');
 const before=scanProject(root);
 write('skills/example/reference.md','changed reference');
 rmSync(join(root,'skills/example/remove.txt'));
 write('skills/example/new.txt','new');
 write('.cursor/skills/added/SKILL.md','added');
 const after=scanProject(root),diff=compareLocks(before,after);
 assert.equal(diff.matches,false);assert.deepEqual(diff.addedRoots,['.cursor/skills']);
 assert.deepEqual(diff.removed.map(f=>f.path),['skills/example/remove.txt']);
 assert.deepEqual(diff.changed.map(f=>f.path),['skills/example/reference.md']);
 assert.equal(diff.added.length,2);
 assert.equal(compareLocks(after,after).matches,true);
});
test('CLI init, check, snapshot, drift exit and independent trusted baseline',t=>{
 const {root,write,cli}=project(t);
 assert.equal(cli('init').status,2);
 write('skills/example/SKILL.md','a\n');
 assert.equal(cli('init').status,0);
 const first=readFileSync(join(root,LOCK),'utf8');
 assert.equal(cli('init').status,2);
 assert.equal(readFileSync(join(root,LOCK),'utf8'),first);
 assert.equal(cli('check').status,0);
 write('skills/example/SKILL.md','b\n');
 const diff=cli('check','--json');assert.equal(diff.status,1);
 assert.equal(JSON.parse(diff.stdout).changed[0].path,'skills/example/SKILL.md');
 const snap=cli('snapshot');assert.equal(snap.status,0);
 assert.notEqual(snap.stdout,first);assert.equal(readFileSync(join(root,LOCK),'utf8'),first);
 write('trusted.json',first);write(LOCK,snap.stdout);
 assert.equal(cli('check').status,0);
 assert.equal(cli('check','--baseline',join(root,'trusted.json')).status,1);
 assert.equal(cli('check','--unknown').status,2);
});
test('refuses symlink roots, ancestors and companion files rather than hiding risk', {skip:process.platform==='win32'},t=>{
 const {root,write}=project(t);
 write('outside/SKILL.md','outside');
 symlinkSync(join(root,'outside'),join(root,'skills'),'dir');
 assert.throws(()=>scanProject(root),/symlink/);
 rmSync(join(root,'skills'));
 symlinkSync(join(root,'outside'),join(root,'.agents'),'dir');
 assert.throws(()=>scanProject(root),/symlink/);
 rmSync(join(root,'.agents'));
 write('skills/example/SKILL.md','safe');
 symlinkSync(join(root,'outside/SKILL.md'),join(root,'skills/example/ref.md'));
 assert.throws(()=>scanProject(root),/Symlink/);
});
test('rejects traversal, malformed lock, duplicates and case collisions',t=>{
 const {root,write}=project(t);
 write('skills/example/SKILL.md','original');
 const lock=scanProject(root),file=lock.files[0];
 for(const p of ['../secret','skills/../secret','skills//secret','skills/a\\b','skills/CON','skills/a:stream','skills/a\x9bb','skills/a\u2028b','skills/a\u2029b','skills/a\u202egnp.dm','skills/a\u2066b','skills/a\u061cb','skills/a\u200eb','skills/a\u200fb'])assert.throws(()=>validateLock({...lock,files:[{...file,path:p}]}),p);
 assert.throws(()=>validateLock({...lock,files:[file,file]}));
 assert.throws(()=>validateLock({...lock,files:[{...file,sha256:'fake'}]}));
 assert.throws(()=>validateLock({...lock,roots:['other']}));
 const upper={...file,path:'skills/EXAMPLE/SKILL.md'};
 assert.throws(()=>validateLock({...lock,files:[upper,file]}));
});
test('large files and nonportable names fail closed',t=>{
 const {root,write}=project(t);
 write('skills/example/SKILL.md','ok');
 write('skills/example/big.bin',Buffer.alloc(8*1024*1024+1));
 assert.throws(()=>scanProject(root),/budget/);
 rmSync(join(root,'skills/example/big.bin'));
 if(process.platform!=='win32'){
  write('skills/example/bad:name','no');assert.throws(()=>scanProject(root),/nonportable/);
  rmSync(join(root,'skills/example/bad:name'));
  for(const bad of ['bad\u202egnp.dm','bad\u2028line','bad\x9bcsi','bad\u2066iso']){
   write('skills/example/'+bad,'no');assert.throws(()=>scanProject(root),/nonportable/);
   rmSync(join(root,'skills/example/'+bad));
  }
  const nfc='hướng-dẫn.md'.normalize('NFC');
  write('skills/example/'+nfc,'ok');
  assert.ok(scanProject(root).files.some(f=>f.path==='skills/example/'+nfc));
 }
});
