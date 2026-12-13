import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync,symlinkSync,readFileSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {scanProject,validateLock,compareLocks,diffProjects,skillPaths,LOCK} from '../tools/skillguard.mjs';
const cli=fileURLToPath(new URL('../tools/skillguard.mjs',import.meta.url));
const skip=process.platform==='win32'; // Native installer junctions are absolute and intentionally unsupported.
function project(t){
 const root=mkdtempSync(join(tmpdir(),'lumi-alias-'));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const write=(p,s)=>{mkdirSync(dirname(join(root,p)),{recursive:true});writeFileSync(join(root,p),s);};
 const link=(p,target)=>{mkdirSync(dirname(join(root,p)),{recursive:true});symlinkSync(target,join(root,p));};
 const run=(...args)=>spawnSync(process.execPath,[cli,...args,'--project',root],{encoding:'utf8'});
 return {root,write,link,run};
}
const canonical='.agents/skills/example',alias='.claude/skills/example',target='../../'+canonical;
test('documented POSIX installer-style layout: canonical bytes once, direct aliases recorded', {skip}, t=>{
 const p=project(t);
 p.write(canonical+'/SKILL.md','---\nname: example\ndescription: Example skill.\n---\nReview input.');
 p.write(canonical+'/references/guide.md','guide');
 p.link(alias,target);
 p.link('.cursor/skills/example',target);
 const inventory=scanProject(p.root);
 assert.equal(inventory.schemaVersion,2);
 assert.deepEqual(skillPaths(inventory),[canonical]);
 assert.equal(inventory.files.length,2);
 assert.deepEqual(inventory.aliases,[{path:alias,target},{path:'.cursor/skills/example',target}]);
 assert.deepEqual(scanProject(p.root),inventory);
 assert.equal(p.run('init').status,0);
 assert.equal(p.run('check').status,0);
 assert.deepEqual(JSON.parse(readFileSync(join(p.root,LOCK),'utf8')),inventory);
 // A companion edit is seen through its canonical location, not duplicated under each alias.
 p.write(canonical+'/references/guide.md','changed');
 const result=p.run('check','--json');
 assert.equal(result.status,1,result.stderr);
 assert.deepEqual(JSON.parse(result.stdout).changed.map(f=>f.path),[canonical+'/references/guide.md']);
});
test('copy-mode v1 locks remain valid; alias changes are visible even with identical physical bytes',{skip},t=>{
 const p=project(t),q=project(t);
 for(const x of [p,q]){
  x.write(canonical+'/SKILL.md','same');
  mkdirSync(join(x.root,'.claude/skills'),{recursive:true});
 }
 const v1=scanProject(p.root);
 assert.equal(v1.schemaVersion,1);assert.equal(validateLock(v1),v1);
 q.link(alias,target);
 const v2=scanProject(q.root);
 assert.equal(v2.schemaVersion,2);
 const diff=diffProjects(p.root,q.root);
 assert.equal(diff.matches,false);assert.equal(diff.beforeAliases,0);assert.equal(diff.afterAliases,1);
 assert.deepEqual(diff.addedAliases,[{path:alias,target}]);
 assert.equal(diff.changed.length,0);assert.equal(diff.added.length,0);
 assert.deepEqual(compareLocks(v2,v1).removedAliases,[{path:alias,target}]);
 assert.equal(compareLocks(v2,v2).matches,true);
 assert.equal(q.run('diff','--against',p.root,'--json').status,1);
});
test('reject dangling links, absolute links, cross-name links, traversal, canonical symlinks and nested links',{skip},t=>{
 for(const kind of ['dangling','absolute','cross-name','traversal','canonical-link','nested','root-link','node-modules','file-target']){
  const p=project(t);
  p.write('outside/SKILL.md','outside');
  if(kind==='dangling')p.link(alias,target);
  else if(kind==='absolute'){p.write(canonical+'/SKILL.md','ok');p.link(alias,join(p.root,canonical));}
  else if(kind==='cross-name'){p.write('.agents/skills/other/SKILL.md','other');p.link(alias,'../../.agents/skills/other');}
  else if(kind==='traversal'){p.write(canonical+'/SKILL.md','ok');p.link(alias,'../../.agents/skills/../skills/example');}
  else if(kind==='canonical-link'){p.link(canonical,'../../outside');p.link(alias,target);}
  else if(kind==='nested'){p.write(canonical+'/SKILL.md','ok');p.link(canonical+'/ref.md','../../../outside/SKILL.md');}
  else if(kind==='root-link'){p.write(canonical+'/SKILL.md','ok');p.link('.claude/skills','../.agents/skills');}
  else if(kind==='node-modules'){p.write('node_modules/pkg/skills/example/SKILL.md','pkg');p.link(canonical,'../../node_modules/pkg/skills/example');}
  else {p.write(canonical,'not a directory');p.link(alias,target);}
  assert.throws(()=>scanProject(p.root),undefined,kind);
  const r=p.run('init');assert.equal(r.status,2,kind);assert.equal(existsSync(join(p.root,LOCK)),false,kind);
 }
});
test('reject malformed alias locks including missing canonical entrypoints, overlapping files and path collisions',{skip},t=>{
 const p=project(t);p.write(canonical+'/SKILL.md','ok');p.link(alias,target);
 const lock=scanProject(p.root),file=lock.files[0],a=lock.aliases[0];
 for(const bad of [
  {...lock,aliases:[]},
  {...lock,aliases:[a,a]},
  {...lock,aliases:[{path:'../outside',target}]},
  {...lock,aliases:[{path:alias,target:'/outside'}]},
  {...lock,aliases:[{path:alias,target:'../../.agents/skills/other'}]},
  {...lock,files:[]},
  {...lock,files:[file,{...file,path:alias+'/SKILL.md'}]},
  {...lock,files:[file,{...file,path:'.claude/skills/EXAMPLE/SKILL.md'}]},
  {...lock,roots:['.agents/skills']},
  {...lock,schemaVersion:1}
 ])assert.throws(()=>validateLock(bad));
});
test('copy-only projects and existing schema-v1 locks work on every supported test OS',t=>{
 const p=project(t);p.write('skills/example/SKILL.md','copy');
 assert.equal(p.run('init').status,0);assert.equal(scanProject(p.root).schemaVersion,1);
 assert.equal(p.run('check').status,0);
});
