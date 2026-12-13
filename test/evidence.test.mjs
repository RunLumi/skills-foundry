import test from 'node:test';
import assert from 'node:assert/strict';
import {loadRegistry} from '../scripts/registry.mjs';
import {loadEvidence,validateEvidence,summarizeRun,evidenceFor,benchmarkKey} from '../scripts/evidence.mjs';
import {lintSkill} from '../website/skill-lint.js';
const entries=loadRegistry();
const {benchmarks,data}=loadEvidence(entries);
const b=benchmarks[0],e=entries.find(x=>x.slug===b.slug);
const run={id:'sample-run',slug:e.slug,sourceKey:e.sourceKey,date:'2026-12-13',reviewer:'Example evaluator',limitations:'Synthetic test record, never published.',model:'test-model',protocol:'Matched settings',configuration:'Example',benchmarkId:b.id,benchmarkVersion:b.version,benchmarkKey:benchmarkKey(b),trials:b.cases.map((c,i)=>({caseId:c.id,repeat:1,baseline:i===0,withSkill:i!==0,rationale:'Synthetic fixture'}))};
test('real catalog evidence and benchmark schemas validate',()=>{assert.ok(benchmarks.length>=5);assert.ok(benchmarks.every(x=>x.cases.length>=3));assert.doesNotThrow(()=>validateEvidence(data,entries,benchmarks));});
test('paired summaries retain regressions',()=>{assert.deepEqual(summarizeRun(run),{n:3,baseline:1,withSkill:2,improved:2,regressed:1,deltaPoints:33.3});});
test('valid synthetic evidence displays only for exact source',()=>{const d=validateEvidence({reviews:[],runs:[run]},entries,benchmarks);assert.equal(evidenceFor(e,benchmarks,d).runs.length,1);const stale=evidenceFor({...e,sourceKey:'sha256:'+'0'.repeat(64)},benchmarks,d);assert.equal(stale.runs.length,0);assert.equal(stale.historyCount,1);});
test('incomplete and duplicate trial records rejected',()=>{assert.throws(()=>validateEvidence({reviews:[],runs:[{...run,trials:run.trials.slice(1)}]},entries,benchmarks));assert.throws(()=>validateEvidence({reviews:[],runs:[{...run,trials:[...run.trials,run.trials[0]]}]},entries,benchmarks));});
test('unbalanced trial counts rejected',()=>assert.throws(()=>validateEvidence({reviews:[],runs:[{...run,trials:[...run.trials,{...run.trials[0],repeat:2}]}]},entries,benchmarks)));
test('current concerns are visible and stale reviews excluded',()=>{const r={id:'sample-review',slug:e.slug,sourceKey:e.sourceKey,date:'2026-12-13',reviewer:'Example',limitations:'Example only',scope:'Static review',outcome:'concerns-found'};const d=validateEvidence({reviews:[r],runs:[]},entries,benchmarks);assert.equal(evidenceFor(e,benchmarks,d).status,'concerns-recorded');assert.equal(evidenceFor({...e,sourceKey:'sha256:'+'0'.repeat(64)},benchmarks,d).status,'unreviewed');});
test('invalid dates and missing reviewer rejected',()=>{assert.throws(()=>validateEvidence({reviews:[],runs:[{...run,date:'2026-02-31'}]},entries,benchmarks));assert.throws(()=>validateEvidence({reviews:[],runs:[{...run,reviewer:''}]},entries,benchmarks));});
test('shared linter rejects traversal, YAML ambiguities and empty body',()=>{for(const bad of ['---\nname: ../evil\ndescription: hi\n---\nbody','---\nname: example\ndescription: key: value\n---\nbody','---\nname: example\ndescription: hi\n---\n   '])assert.ok(lintSkill(bad).errors.length);assert.equal(lintSkill('---\nname: example\ndescription: hi\n---\nbody').errors.length,0);});

test('edited benchmark content invalidates prior evaluation even without a version bump',()=>{const changed={...b,cases:b.cases.map((c,i)=>i===0?{...c,criterion:c.criterion+' Clarification.'}:c)};const updated=benchmarks.map(x=>x.id===b.id?changed:x);assert.notEqual(benchmarkKey(changed),benchmarkKey(b));assert.equal(evidenceFor(e,updated,{reviews:[],runs:[run]}).runs.length,0);});
