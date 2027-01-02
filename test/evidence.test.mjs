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
test('evidence rejects traversal or invalid GitHub source keys and Unicode line breaks',()=>{
 const sha40='a'.repeat(40);
 for(const badKey of [
  `https://github.com/org/repo/blob/${sha40}/../SKILL.md`,
  `https://github.com/org/repo/blob/${sha40}/./SKILL.md`,
  `https://github.com/org/../blob/${sha40}/SKILL.md`,
  `https://github.com/-org/repo/blob/${sha40}/SKILL.md`,
 ])assert.throws(()=>validateEvidence({reviews:[],runs:[{...run,sourceKey:badKey}]},entries,benchmarks),badKey);
 assert.doesNotThrow(()=>validateEvidence({reviews:[],runs:[{...run,sourceKey:`https://github.com/RunLumi/skills-foundry/blob/${sha40}/skills/example/SKILL.md`}]},entries,benchmarks));
 assert.throws(()=>validateEvidence({reviews:[],runs:[{...run,reviewer:'Eval\u2028Name'}]},entries,benchmarks));
});
test('shared linter rejects traversal, YAML ambiguities and empty body',()=>{for(const bad of ['---\nname: ../evil\ndescription: hi\n---\nbody','---\nname: y\ndescription: hi\n---\nbody','---\nname: n\ndescription: hi\n---\nbody','---\nname: example\ndescription: key: value\n---\nbody','---\nname: example\ndescription: summary:\n---\nbody','---\nname: example\ndescription: - item\n---\nbody','---\nname: example\ndescription: : value\n---\nbody','---\nname: example\ndescription: -\n---\nbody','---\nname: example\ndescription: :\n---\nbody','---\nname: example\ndescription: 0x10\n---\nbody','---\nname: example\ndescription: -0x10\n---\nbody','---\nname: example\ndescription: +0o755\n---\nbody','---\nname: example\ndescription: -0b1010\n---\nbody','---\nname: example\ndescription: 0o755\n---\nbody','---\nname: example\ndescription: 0b1010\n---\nbody','---\nname: example\ndescription: y\n---\nbody','---\nname: example\ndescription: N\n---\nbody','---\nname: example\ndescription: .inf\n---\nbody','---\nname: example\ndescription: -.inf\n---\nbody','---\nname: example\ndescription: .nan\n---\nbody','---\nname: example\ndescription: .5\n---\nbody','---\nname: example\ndescription: -.5\n---\nbody','---\nname: example\ndescription: line1\u2028line2\n---\nbody','---\nname: example\ndescription: line1\u2029line2\n---\nbody','---\nname: example\ndescription: bad\x9bcsi\n---\nbody','---\nname: example\ndescription: bad\u202erev\n---\nbody','---\nname: example\ndescription: bad\u2066iso\n---\nbody','---\nname: example\ndescription: bad\u061calm\n---\nbody','---\nname: example\ndescription: hi\n---\n   '])assert.ok(lintSkill(bad).errors.length,JSON.stringify(bad));for(const good of ['---\nname: example\ndescription: hi\n---\nbody','---\nname: example\ndescription: Checks builds at 12:30 UTC\n---\nbody','---\nname: example\ndescription: .NET build helper\n---\nbody','---\nname: example\ndescription: -flag mode helper\n---\nbody'])assert.equal(lintSkill(good).errors.length,0,JSON.stringify(good));});

test('edited benchmark content invalidates prior evaluation even without a version bump',()=>{const changed={...b,cases:b.cases.map((c,i)=>i===0?{...c,criterion:c.criterion+' Clarification.'}:c)};const updated=benchmarks.map(x=>x.id===b.id?changed:x);assert.notEqual(benchmarkKey(changed),benchmarkKey(b));assert.equal(evidenceFor(e,updated,{reviews:[],runs:[run]}).runs.length,0);});
