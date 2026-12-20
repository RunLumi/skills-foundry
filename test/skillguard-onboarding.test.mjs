import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync,cpSync,existsSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {diffProjects,scanProject,skillPaths,LOCK} from '../tools/skillguard.mjs';

const trustedSource=fileURLToPath(new URL('../tools/skillguard.mjs',import.meta.url));
const catalogSource=fileURLToPath(new URL('../skills/',import.meta.url));
function workspace(t){
 const root=mkdtempSync(join(tmpdir(),'lumi-onboarding-'));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const base=join(root,'trusted base'),candidate=join(root,'candidate checkout');
 mkdirSync(base);mkdirSync(candidate);
 function write(dir,path,text){const target=join(dir,path);mkdirSync(dirname(target),{recursive:true});writeFileSync(target,text);}
 function run(script,args){const r=spawnSync(process.execPath,[script,...args],{encoding:'utf8'});if(r.error)throw r.error;return r;}
 return {root,base,candidate,write,run,diff:(...args)=>run(trustedSource,['diff','--against',base,'--project',candidate,...args])};
}

test('two-checkout diff needs no lock and identifies added, removed and modified files',t=>{
 const w=workspace(t);
 for(const dir of [w.base,w.candidate])w.write(dir,'skills/example/SKILL.md','same instructions');
 w.write(w.base,'skills/example/old.md','old');w.write(w.candidate,'skills/example/new.md','new');
 w.write(w.base,'skills/example/ref.md','old reference');w.write(w.candidate,'skills/example/ref.md','new reference');
 const result=w.diff('--json');assert.equal(result.status,1,result.stderr);
 const report=JSON.parse(result.stdout);
 assert.equal(report.beforeSkills,1);assert.equal(report.afterSkills,1);
 assert.deepEqual(report.added.map(x=>x.path),['skills/example/new.md']);
 assert.deepEqual(report.removed.map(x=>x.path),['skills/example/old.md']);
 assert.deepEqual(report.changed.map(x=>x.path),['skills/example/ref.md']);
 assert.ok(!existsSync(join(w.base,LOCK)));assert.ok(!existsSync(join(w.candidate,LOCK)));
 assert.equal(w.diff().status,1);
});
test('first skill addition and last skill removal are reported; empty versus empty is not a pass',t=>{
 const w=workspace(t);
 assert.equal(w.diff().status,2);
 w.write(w.candidate,'.agents/skills/example/SKILL.md','example');
 const add=w.diff('--json');assert.equal(add.status,1);
 assert.equal(JSON.parse(add.stdout).beforeSkills,0);
 assert.deepEqual(JSON.parse(add.stdout).addedRoots,['.agents/skills']);
 const remove=w.run(trustedSource,['diff','--against',w.candidate,'--project',w.base,'--json']);
 assert.equal(remove.status,1);assert.equal(JSON.parse(remove.stdout).afterSkills,0);
 assert.equal(w.run(trustedSource,['diff','--project',w.base]).status,2);
 assert.equal(w.diff('--baseline','not-allowed').status,2);
 assert.equal(w.run(trustedSource,['scan','--against',w.base]).status,2);
});
test('real Lumi catalog dogfood: clean comparison, drift, candidate-controlled lock/checker, and recovery',t=>{
 const w=workspace(t);
 for(const dir of [w.base,w.candidate]){
  cpSync(catalogSource,join(dir,'skills'),{recursive:true,errorOnExist:true});
  w.write(dir,'tools/skillguard.mjs',readFileSync(trustedSource));
 }
 const trusted=join(w.base,'tools/skillguard.mjs'),original=scanProject(w.base);
 assert.ok(skillPaths(original).length>=10);
 const first=skillPaths(original)[0]+'/SKILL.md';
 const before=readFileSync(join(w.base,first));
 const start=performance.now();
 const unchanged=w.run(trusted,['diff','--against',w.base,'--project',w.candidate,'--json']);
 assert.equal(unchanged.status,0,unchanged.stderr);
 assert.equal(JSON.parse(unchanged.stdout).matches,true);
 const elapsed=Math.round(performance.now()-start);
 // Record real fixture timing; do not treat this as independent adoption or a general benchmark.
 t.diagnostic('Internal catalog comparison: '+skillPaths(original).length+' skills; '+original.files.length+' files; '+elapsed+' ms on this runner.');
 w.write(w.candidate,first,Buffer.concat([before,Buffer.from('\nSynthetic drift for integration test.\n')]));
 // An attacker or careless contributor can refresh their own lock and even replace the candidate checker.
 assert.equal(w.run(trusted,['init','--project',w.candidate]).status,0);
 assert.equal(w.run(trusted,['check','--project',w.candidate]).status,0);
 w.write(w.candidate,'tools/skillguard.mjs','throw Error("Candidate checker must never execute");\n');
 const changed=w.run(trusted,['diff','--against',w.base,'--project',w.candidate,'--json']);
 assert.equal(changed.status,1,changed.stderr);
 const report=JSON.parse(changed.stdout);assert.deepEqual(report.changed.map(x=>x.path),[first]);
 // Restore only the temporary fixture, then verify the original project was never changed.
 w.write(w.candidate,first,before);
 assert.equal(w.run(trusted,['diff','--against',w.base,'--project',w.candidate]).status,0);
 assert.deepEqual(scanProject(w.base),original);
 assert.deepEqual(readFileSync(join(catalogSource,first.slice('skills/'.length))),before);
});
test('unsupported candidate layouts fail closed with actionable guidance',{skip:process.platform==='win32'},t=>{
 const w=workspace(t);
 w.write(w.base,'skills/example/SKILL.md','example');
 mkdirSync(join(w.candidate,'skills'));
 symlinkSync(join(w.base,'skills/example'),join(w.candidate,'skills/example'),'dir');
 const result=w.diff('--json');assert.equal(result.status,2);
 assert.match(result.stderr,/Symlink refused/);assert.match(result.stderr,/reviewed copy layout/);
 assert.equal(result.stdout,'');
});
test('diff is deterministic, checks all roots and does not read unrelated files',t=>{
 const w=workspace(t);
 for(const dir of [w.base,w.candidate]){
  w.write(dir,'.claude/skills/sample/SKILL.md','sample');
  w.write(dir,'.claude/skills/sample/scripts/helper.js','throw Error("never execute")');
 }
 w.write(w.candidate,'private-unrelated.txt','not scanned');
 assert.deepEqual(diffProjects(w.base,w.candidate),diffProjects(w.base,w.candidate));
 assert.equal(w.diff().status,0);
 w.write(w.candidate,'.claude/skills/sample/scripts/helper.js','different');
 assert.equal(w.diff().status,1);
});
