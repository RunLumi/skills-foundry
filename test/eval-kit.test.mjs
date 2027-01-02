import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {cpSync,existsSync,mkdtempSync,rmSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {loadRegistry} from '../scripts/registry.mjs';
import {loadEvidence,validateEvidence,summarizeRun} from '../scripts/evidence.mjs';
import {createPlan,validatePlan,operatorTasks,responseTemplate,blindPacket,gradeTemplate,finalizeRun,fingerprint,validRunId} from '../scripts/eval-kit.mjs';
const entries=loadRegistry(),{benchmarks}=loadEvidence(entries);
const b=benchmarks[0],e=entries.find(s=>s.slug===b.slug);
const p=createPlan(e,b,'unit-test-run',2,()=>1);
const d={schemaVersion:1,date:'2026-12-14',operator:'Test operator',model:'Synthetic fixture model',configuration:'No tools',protocol:'Fresh sessions',limitations:'Synthetic tests only'};
function fixtures(){
 const responses=responseTemplate(p);responses.sanitized=true;
 responses.responses=responses.responses.map(r=>({...r,text:'Synthetic fixture output '+r.id}));
 const packet=blindPacket(p,b,responses),grades=gradeTemplate(packet);
 grades.grader='Fixture grader';grades.confirmed=true;
 grades.grades=grades.grades.map(g=>({...g,outcome:g.id.endsWith('-a')?'pass':'fail',rationale:'Synthetic test rationale'}));
 return {responses,packet,grades};
}
test('paired coverage and operator tasks separate from rubric',()=>{
 assert.equal(p.pairs.length,6);assert.equal(new Set(p.pairs.flatMap(x=>[x.a,x.b])).size,12);
 assert.equal(validatePlan(p,e,b),p);
 const task=operatorTasks(p,b);assert.equal(task.sessions.length,12);
 for(const x of p.pairs){
  const s=task.sessions.filter(y=>[x.a,x.b].includes(y.responseId));
  assert.equal(s[0].condition,'with-skill');assert.equal(s[1].condition,'baseline');assert.equal(s[0].task,s[1].task);assert.ok(s.every(y=>!Object.hasOwn(y,'criterion')));
 }
 assert.ok(!validRunId('../escape'));assert.throws(()=>createPlan(e,b,'bad',0));assert.throws(()=>createPlan(e,b,'bad',11));
});
test('masked grading packet contains rubric and outputs but not assignment or metadata',()=>{
 const {packet}=fixtures();assert.equal(packet.pairs.length,6);
 assert.deepEqual(Object.keys(packet).sort(),['pairs','schemaVersion']);
 for(const x of packet.pairs){assert.deepEqual(Object.keys(x).sort(),['criterion','outputs','task']);assert.equal(x.outputs.length,2);}
 assert.ok(!JSON.stringify(packet).includes('with-skill'));assert.ok(!JSON.stringify(packet).includes(e.sourceKey));
});
test('finalize maps labels to conditions and binds audit',()=>{
 const {responses,packet,grades}=fixtures(),{run,audit}=finalizeRun(p,e,b,d,responses,packet,grades);
 assert.equal(run.auditKey,fingerprint(audit));assert.equal(run.trials.length,6);
 assert.ok(run.trials.every(t=>!t.baseline&&t.withSkill));assert.equal(summarizeRun(run).deltaPoints,100);
 assert.doesNotThrow(()=>validateEvidence({reviews:[],runs:[run]},entries,benchmarks));
 assert.throws(()=>validateEvidence({reviews:[],runs:[{...run,auditKey:'fake'}]},entries,benchmarks));
});
test('reject stale source, edited benchmark, invalid assignment and changed output',()=>{
 const {responses,packet,grades}=fixtures();
 assert.throws(()=>validatePlan(p,{...e,sourceKey:'sha256:'+'0'.repeat(64)},b));
 assert.throws(()=>validatePlan(p,e,{...b,cases:b.cases.map(c=>({...c,criterion:c.criterion+' changed'}))}));
 assert.throws(()=>validatePlan({...p,pairs:p.pairs.map((x,i)=>i?x:{...x,order:['a','a']})},e,b));
 const edited={...responses,responses:responses.responses.map((r,i)=>i?r:{...r,text:'Edited output'})};
 assert.throws(()=>finalizeRun(p,e,b,d,edited,packet,grades));
});
test('reject missing, unconfirmed and duplicate evidence',()=>{
 const {responses,packet,grades}=fixtures();
 assert.throws(()=>blindPacket(p,b,responseTemplate(p)));
 assert.throws(()=>blindPacket(p,b,{...responses,sanitized:false}));
 assert.throws(()=>blindPacket(p,b,{...responses,responses:responses.responses.slice(1)}));
 for(const bad of [{...grades,confirmed:false},{...grades,grades:grades.grades.slice(1)},{...grades,grades:grades.grades.map((g,i)=>i?g:{...g,outcome:null})},{...grades,grades:grades.grades.map(g=>({...g,id:grades.grades[0].id}))},{...grades,packetKey:'changed'}])assert.throws(()=>finalizeRun(p,e,b,d,responses,packet,bad));
});
test('opposite condition assignment and order are supported',()=>{
 const other=createPlan(e,b,'other-run',1,()=>0),r=responseTemplate(other);r.sanitized=true;r.responses=r.responses.map(x=>({...x,text:'Synthetic '+x.id}));
 const packet=blindPacket(other,b,r),g=gradeTemplate(packet);g.grader='Test';g.confirmed=true;g.grades=g.grades.map(x=>({...x,outcome:x.id.endsWith('-a')?'pass':'fail',rationale:'Synthetic'}));
 assert.ok(finalizeRun(other,e,b,d,r,packet,g).run.trials.every(t=>t.baseline&&!t.withSkill));
});
test('eval-cli rejects non-canonical repeats and dangling workspace symlinks',t=>{
 const cli=resolve('scripts/eval-cli.mjs');
 for(const bad of ['0x2','1.0',' 1 ','1e1','+1']){
  const res=spawnSync(process.execPath,[cli,'prepare',b.id,'cli-bad-repeat',bad],{encoding:'utf8'});
  assert.equal(res.status,1,bad);
  assert.match(res.stderr,/positive integer/,bad);
 }
 if(process.platform!=='win32'){
  const dir=mkdtempSync(join(tmpdir(),'lumi-eval-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  cpSync(resolve('registry'),join(dir,'registry'),{recursive:true});
  cpSync(resolve('skills'),join(dir,'skills'),{recursive:true});
  const missingTarget=join(dir,'missing-target');
  symlinkSync(missingTarget,join(dir,'.eval-workspace'));
  const res=spawnSync(process.execPath,[cli,'prepare',b.id,'cli-dangling','1'],{cwd:dir,encoding:'utf8'});
  assert.equal(res.status,1);
  assert.match(res.stderr,/Expected ordinary directory: \.eval-workspace/);
  assert.equal(existsSync(missingTarget),false);
 }
});
test('eval-kit rejects Unicode line separators in single-line metadata and invalid benchmark headers',()=>{
 assert.throws(()=>createPlan(e,{...b,id:'Bad_ID'},'bad-bench-id',1));
 assert.throws(()=>createPlan(e,{...b,version:0},'bad-bench-ver',1));
 assert.throws(()=>createPlan(e,{...b,cases:b.cases.slice(0,2)},'too-few-cases',1));
 const {responses,packet,grades}=fixtures();
 assert.throws(()=>finalizeRun(p,e,b,{...d,operator:'Alice\u2028Bob'},responses,packet,grades));
 assert.throws(()=>finalizeRun(p,e,b,{...d,model:'model\u2029v1'},responses,packet,grades));
 const badGrader={...grades,grader:'Grader\u2028One'};
 assert.throws(()=>finalizeRun(p,e,b,d,responses,packet,badGrader));
});
test('eval-kit rejects C1, Unicode line breaks and bidi override/isolate controls in transcripts while allowing multiline and RTL marks',()=>{
 const base=responseTemplate(p);base.sanitized=true;
 base.responses=base.responses.map(r=>({...r,text:'Line 1\tindented\r\nLine 2 \u200c\u200d\u061c\u200e\u200f'}));
 assert.equal(blindPacket(p,b,base).pairs.length,6);
 for(const bad of ['\x00','\x7f','\x85','\x9b','\u2028','\u2029','\u202a','\u202e','\u2066','\u2069']){
  const tainted={...base,responses:base.responses.map((r,i)=>i?r:{...r,text:'ok'+bad+'end'})};
  assert.throws(()=>blindPacket(p,b,tainted),/invalid output/,JSON.stringify(bad));
 }
});
