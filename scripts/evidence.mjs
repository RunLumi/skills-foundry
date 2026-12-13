import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
export function benchmarkKey(b){return 'sha256:'+createHash('sha256').update(JSON.stringify([b.id,b.slug,b.version,b.title,b.cases.map(c=>[c.id,c.input,c.criterion])])).digest('hex');}
const slug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const text=(x,max=500)=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=max&&!/[\x00-\x1f\x7f]/.test(x);
const date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!Number.isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
const unique=(items,key,label)=>{const seen=new Set();for(const item of items){const k=key(item);if(seen.has(k))throw Error('Duplicate '+label+': '+k);seen.add(k);}};
const check=(ok,msg)=>{if(!ok)throw Error(msg);};
export function validateBenchmarks(items,entries){
  check(Array.isArray(items),'Benchmarks must be an array');
  const known=new Set(entries.map(e=>e.slug));
  for(const b of items){
    check(b&&slug.test(b.id??'')&&known.has(b.slug)&&Number.isSafeInteger(b.version)&&b.version>0&&text(b.title,120),'Invalid benchmark');
    check(Array.isArray(b.cases)&&b.cases.length>=3&&b.cases.length<=100,'Invalid cases: '+b.id);
    for(const c of b.cases)check(c&&slug.test(c.id??'')&&text(c.input,4000)&&text(c.criterion,2000),'Invalid case: '+b.id);
    unique(b.cases,c=>c.id,'case id');
  }
  unique(items,b=>b.id,'benchmark id');
  return items;
}
export function summarizeRun(run){
  const n=run.trials.length;
  const baseline=run.trials.filter(t=>t.baseline).length;
  const withSkill=run.trials.filter(t=>t.withSkill).length;
  const improved=run.trials.filter(t=>!t.baseline&&t.withSkill).length;
  const regressed=run.trials.filter(t=>t.baseline&&!t.withSkill).length;
  return {n,baseline,withSkill,improved,regressed,deltaPoints:Math.round((withSkill-baseline)*1000/n)/10};
}
const sourceKey=x=>typeof x==='string'&&(/^sha256:[a-f0-9]{64}$/.test(x)||/^https:\/\/github\.com\/[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+\/blob\/[a-f0-9]{40}\/(?:[A-Za-z0-9_.-]+\/)*SKILL\.md$/.test(x));
export function validateEvidence(data,entries,benchmarks){
  check(data&&Array.isArray(data.reviews)&&Array.isArray(data.runs),'Evidence requires reviews and runs arrays');
  const bySlug=new Map(entries.map(e=>[e.slug,e]));
  const byBenchmark=new Map(benchmarks.map(b=>[b.id,b]));
  function common(r){
    check(r&&slug.test(r.id??'')&&bySlug.has(r.slug)&&sourceKey(r.sourceKey)&&date(r.date),'Invalid evidence identity');
    check(text(r.reviewer,100)&&text(r.limitations,1000),'Reviewer and limitations are required');
  }
  for(const r of data.reviews){
    common(r);
    check(text(r.scope,1000)&&['no-issues-observed','concerns-found'].includes(r.outcome),'Invalid review outcome or scope');
  }
  for(const r of data.runs){
    common(r);
    check(text(r.model,200)&&text(r.protocol,2000)&&text(r.configuration,1000),'Model, configuration and protocol required');
    const b=byBenchmark.get(r.benchmarkId);
    check(b&&b.slug===r.slug&&Number.isSafeInteger(r.benchmarkVersion)&&r.benchmarkVersion>0&&r.benchmarkVersion<=b.version,'Invalid benchmark reference');
    check(typeof r.benchmarkKey==='string'&&/^sha256:[a-f0-9]{64}$/.test(r.benchmarkKey),'Benchmark fingerprint required');
    if(Object.hasOwn(r,'auditKey'))check(typeof r.auditKey==='string'&&/^sha256:[a-f0-9]{64}$/.test(r.auditKey),'Invalid audit fingerprint');
    check(Array.isArray(r.trials)&&r.trials.length>0&&r.trials.length<=10000,'Invalid trials');
    for(const t of r.trials)check(t&&slug.test(t.caseId??'')&&Number.isSafeInteger(t.repeat)&&t.repeat>0&&typeof t.baseline==='boolean'&&typeof t.withSkill==='boolean'&&text(t.rationale,2000),'Invalid trial');
    unique(r.trials,t=>t.caseId+':'+t.repeat,'paired trial');
    if(r.benchmarkVersion===b.version&&r.benchmarkKey===benchmarkKey(b)){
      const ids=new Set(b.cases.map(c=>c.id));
      check(r.trials.every(t=>ids.has(t.caseId))&&b.cases.every(c=>r.trials.some(t=>t.caseId===c.id)),'Run must cover all current public cases');
      const counts=b.cases.map(c=>r.trials.filter(t=>t.caseId===c.id).length);
      check(counts.every(n=>n===counts[0]),'Use the same repeat count for every case');
    }
  }
  unique([...data.reviews,...data.runs],r=>r.id,'evidence id');
  return data;
}
export function evidenceFor(entry,benchmarks,data){
  const reviews=data.reviews.filter(r=>r.slug===entry.slug&&r.sourceKey===entry.sourceKey);
  const runs=data.runs.filter(r=>r.slug===entry.slug&&r.sourceKey===entry.sourceKey&&benchmarks.some(b=>b.id===r.benchmarkId&&b.version===r.benchmarkVersion&&benchmarkKey(b)===r.benchmarkKey)).map(r=>({...r,summary:summarizeRun(r)}));
  const historyCount=data.reviews.filter(r=>r.slug===entry.slug).length+data.runs.filter(r=>r.slug===entry.slug).length-reviews.length-runs.length;
  return {reviews,runs,historyCount,status:reviews.some(r=>r.outcome==='concerns-found')?'concerns-recorded':reviews.length?'review-recorded':'unreviewed'};
}
export function loadEvidence(entries,root=process.cwd()){
  const benchmarks=validateBenchmarks(JSON.parse(readFileSync(join(root,'registry/benchmarks.json'),'utf8')),entries);
  const data=validateEvidence(JSON.parse(readFileSync(join(root,'registry/evidence.json'),'utf8')),entries,benchmarks);
  return {benchmarks,data};
}
