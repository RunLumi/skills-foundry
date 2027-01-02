import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSubmission,makeEvaluation} from '../website/workbench-core.js';
import {loadRegistry,validateRegistry,validateSkill} from '../scripts/registry.mjs';
import {loadEvidence,validateEvidence,benchmarkKey,evidenceFor} from '../scripts/evidence.mjs';
const input={slug:'example-review',name:'Example Review',description:'Review supplied material against a rubric.',author:'Example author',category:'engineering',body:'# Review\n\nRead supplied evidence and report gaps.',permissions:'Read files\nRead files',licenseAccepted:true};
test('studio prepares an accepted hosted entry and matching source',()=>{
 const result=makeSubmission(input);
 assert.equal(result.path,'skills/example-review/SKILL.md');
 assert.doesNotThrow(()=>validateRegistry([result.entry]));
 assert.doesNotThrow(()=>validateSkill(result.markdown,result.entry.slug));
 assert.deepEqual(result.entry.permissions,['Read files']);
 assert.equal(result.entry.review,'unreviewed');
});
test('studio rejects invalid slug, missing permission to license, YAML ambiguity and empty body',()=>{
 for(const bad of [{slug:'../bad'},{licenseAccepted:false},{description:'true'},{description:'x: y'},{body:' '},{category:'unknown'},{slug:'123'}])assert.throws(()=>makeSubmission({...input,...bad}));
});
test('registry rejects unknown metadata and source fields',()=>{
 const {entry}=makeSubmission(input);
 assert.throws(()=>validateRegistry([{...entry,secret:'unexpected'}]));
 assert.throws(()=>validateRegistry([{...entry,source:{type:'hosted',url:'https://example.com'}}]));
});
const entries=loadRegistry(),{benchmarks}=loadEvidence(entries);
const b=benchmarks[0],e=entries.find(x=>x.slug===b.slug);
const packet={skill:{slug:e.slug,sourceKey:e.sourceKey},benchmark:{...b,benchmarkKey:benchmarkKey(b)}};
const evaluation={id:'sample-run',date:'2026-12-14',reviewer:'Example evaluator',model:'Example model',protocol:'Fresh matched sessions',configuration:'No tools, identical settings',limitations:'Public cases only',confirmed:true,trials:b.cases.map((c,i)=>({caseId:c.id,baseline:'fail',withSkill:i===0?'fail':'pass',rationale:'Synthetic unit-test evidence; not a real evaluation'}))};
test('manual recorder produces schema-valid paired record tied to exact source and benchmark',()=>{
 const run=makeEvaluation(packet,evaluation);
 const data=validateEvidence({reviews:[],runs:[run]},entries,benchmarks);
 assert.equal(run.trials.length,b.cases.length);
 assert.equal(evidenceFor(e,benchmarks,data).runs.length,1);
 assert.equal(run.trials[0].withSkill,false);
});
test('manual recorder rejects missing outcomes, duplicates, missing confirmation and invalid dates',()=>{
 for(const bad of [{confirmed:false},{date:'2026-02-30'},{trials:evaluation.trials.slice(1)},{trials:evaluation.trials.map((x,i)=>i?x:{...x,withSkill:''})},{trials:evaluation.trials.map(x=>({...x,caseId:b.cases[0].id}))},{reviewer:''}])assert.throws(()=>makeEvaluation(packet,{...evaluation,...bad}));
});
test('studio, registry and manual recorder reject Unicode line separators, C1, bidi controls and malformed evaluation packets',()=>{
 for(const bad of [{name:'Example\u2028Review'},{author:'Author\u2029Name'},{permissions:'Read\u2028files'},{name:'Bad\x9bName'},{author:'Bad\u202eAuthor'},{permissions:'Read\u2066files'},{name:'Bad\u061cName'},{author:'Bad\u200fAuthor'}])assert.throws(()=>makeSubmission({...input,...bad}));
 assert.doesNotThrow(()=>makeSubmission({...input,name:'Valid\u200cJoin\u200dName'}));
 const {entry}=makeSubmission(input);
 for(const bad of [{name:'Bad\u2028Name'},{author:'Bad\u2029Author'},{license:'MIT\u2028'},{permissions:['Read\u2029files']},{name:'Bad\x9bName'},{author:'Bad\u202eAuthor'},{permissions:['Read\u200efiles']}])assert.throws(()=>validateRegistry([{...entry,...bad}]));
 assert.throws(()=>makeEvaluation(packet,{...evaluation,reviewer:'Bad\u202eReviewer'}));
 assert.throws(()=>makeEvaluation(packet,{...evaluation,model:'Model\x9bv1'}));
 const sha40='a'.repeat(40);
 const badPackets=[
  {...packet,skill:{...packet.skill,sourceKey:'not-a-source-key'}},
  {...packet,skill:{...packet.skill,sourceKey:'https://github.com/org/repo/blob/main/SKILL.md'}},
  {...packet,skill:{...packet.skill,sourceKey:`https://github.com/org/repo/blob/${sha40}/../SKILL.md`}},
  {...packet,skill:{...packet.skill,sourceKey:`https://github.com/org/../blob/${sha40}/SKILL.md`}},
  {...packet,skill:{...packet.skill,sourceKey:`https://github.com/-org/repo/blob/${sha40}/SKILL.md`}},
  {...packet,benchmark:{...packet.benchmark,id:'Bad_ID'}},
  {...packet,benchmark:{...packet.benchmark,version:0}},
  {...packet,benchmark:{...packet.benchmark,cases:[...packet.benchmark.cases,packet.benchmark.cases[0]]}},
  {...packet,benchmark:{...packet.benchmark,cases:Array.from({length:101},(_,i)=>({id:`case-${i+1}`,input:'x',criterion:'y'}))}},
 ];
 for(const badPacket of badPackets)assert.throws(()=>makeEvaluation(badPacket,evaluation));
});
