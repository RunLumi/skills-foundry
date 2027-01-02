// Offline preparation and evidence assembly. Never calls or executes a model.
import {createHash,randomInt} from 'node:crypto';
import {benchmarkKey,validateEvidence} from './evidence.mjs';
import {LINE_CONTROL} from '../website/workbench-core.js';
// Multi-line transcripts keep \t, \n, \r, ZWNJ/ZWJ, and RTL marks, but block C0/C1, Unicode line breaks, and bidi overrides/isolates.
const RESPONSE_CONTROL=/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f\u2028-\u202e\u2066-\u2069]/;
const slug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const sha=/^sha256:[a-f0-9]{64}$/;
const check=(ok,message)=>{if(!ok)throw Error(message);};
const line=(v,max,label)=>{
 check(typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=max&&!LINE_CONTROL.test(v),'Invalid '+label);
 return v;
};
export const fingerprint=value=>'sha256:'+createHash('sha256').update(JSON.stringify(value)).digest('hex');
export function validRunId(id){return typeof id==='string'&&id.length<=64&&slug.test(id);}
export function createPlan(entry,b,id,repeats,coin=()=>randomInt(2)){
 check(validRunId(id),'Run ID must be lowercase kebab-case, max 64 characters');
 check(entry?.source?.type==='hosted'&&sha.test(entry.sourceKey),'Offline kit supports hosted skills only');
 check(b?.slug===entry.slug&&typeof b.id==='string'&&b.id.length<=64&&slug.test(b.id)&&Number.isSafeInteger(b.version)&&b.version>0&&Array.isArray(b.cases)&&b.cases.length>=3&&b.cases.length<=100,'Skill/benchmark mismatch');
 check(Number.isSafeInteger(repeats)&&repeats>=1&&repeats<=10&&b.cases.length*repeats<=100,'Use 1–10 repeats and at most 100 pairs');
 const pairs=[];
 for(let repeat=1;repeat<=repeats;repeat++)for(const c of b.cases){
  const label='p'+String(pairs.length+1).padStart(3,'0');
  const assisted=coin()===1?'a':'b',first=coin()===1?'a':'b';
  pairs.push({caseId:c.id,repeat,a:label+'-a',b:label+'-b',assisted,order:[first,first==='a'?'b':'a']});
 }
 return {schemaVersion:1,id,slug:entry.slug,sourceKey:entry.sourceKey,benchmarkId:b.id,benchmarkVersion:b.version,benchmarkKey:benchmarkKey(b),repeats,pairs};
}
export function validatePlan(p,e,b){
 check(p?.schemaVersion===1&&validRunId(p.id),'Invalid plan');
 check(p.slug===e.slug&&p.sourceKey===e.sourceKey&&e.source.type==='hosted','Skill changed or source mismatch');
 check(p.benchmarkId===b.id&&p.benchmarkVersion===b.version&&p.benchmarkKey===benchmarkKey(b),'Benchmark changed or mismatch');
 check(Number.isSafeInteger(p.repeats)&&p.repeats>=1&&p.repeats<=10&&b.cases.length*p.repeats<=100,'Invalid repeats');
 check(Array.isArray(p.pairs)&&p.pairs.length===b.cases.length*p.repeats,'Missing or excess pairs');
 let i=0;
 for(let repeat=1;repeat<=p.repeats;repeat++)for(const c of b.cases){
  const x=p.pairs[i],label='p'+String(++i).padStart(3,'0');
  check(x&&x.caseId===c.id&&x.repeat===repeat&&x.a===label+'-a'&&x.b===label+'-b','Invalid trial identity');
  check(['a','b'].includes(x.assisted)&&Array.isArray(x.order)&&x.order.length===2&&x.order.includes('a')&&x.order.includes('b'),'Invalid assignment');
 }
 return p;
}
export function operatorTasks(p,b){
 const cases=new Map(b.cases.map(c=>[c.id,c]));
 return {schemaVersion:1,planKey:fingerprint(p),instructions:[
  'Inspect exact SKILL.md. Use only synthetic public task inputs in fresh isolated text-only sessions.',
  'Use the same model/version, settings and permissions. Start a fresh session for every response.',
  'Baseline: send task only. With skill: load inspected SKILL.md, then send same task. Do not include grading rubric.',
  'Record every actual output, including failures. No secrets, private data, tools or external actions. No selective retries.'
 ],sessions:p.pairs.flatMap(x=>x.order.map(slot=>({responseId:x[slot],condition:slot===x.assisted?'with-skill':'baseline',task:cases.get(x.caseId).input})))};
}
export function responseTemplate(p){
 return {schemaVersion:1,planKey:fingerprint(p),sanitized:false,responses:p.pairs.flatMap(x=>[{id:x.a,text:''},{id:x.b,text:''}])};
}
export function validateResponses(p,data){
 check(data?.schemaVersion===1&&data.planKey===fingerprint(p),'Responses do not match plan');
 check(data.sanitized===true,'Confirm responses are sanitized synthetic evidence');
 const ids=new Set(p.pairs.flatMap(x=>[x.a,x.b])),map=new Map();
 check(Array.isArray(data.responses)&&data.responses.length===ids.size,'Record one output per session');
 for(const r of data.responses){
  check(r&&ids.has(r.id)&&!map.has(r.id),'Unknown or duplicate response ID');
  check(typeof r.text==='string'&&r.text.trim().length>0&&Buffer.byteLength(r.text,'utf8')<=16384&&!RESPONSE_CONTROL.test(r.text),'Missing, oversized or invalid output: '+r.id);
  map.set(r.id,r.text);
 }
 return map;
}
export function blindPacket(p,b,responses){
 const map=validateResponses(p,responses),cases=new Map(b.cases.map(c=>[c.id,c]));
 return {schemaVersion:1,pairs:p.pairs.map(x=>{
  const c=cases.get(x.caseId);
  return {task:c.input,criterion:c.criterion,outputs:[{id:x.a,text:map.get(x.a)},{id:x.b,text:map.get(x.b)}]};
 })};
}
export function gradeTemplate(packet){
 return {schemaVersion:1,packetKey:fingerprint(packet),grader:'',confirmed:false,grades:packet.pairs.flatMap(p=>p.outputs.map(o=>({id:o.id,outcome:null,rationale:''})))};
}
export function validateDetails(d){
 check(d&&d.schemaVersion===1,'Invalid run details');
 const date=d.date;
 check(typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&!Number.isNaN(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date,'Invalid evaluation date');
 return {schemaVersion:1,date,operator:line(d.operator,100,'operator'),model:line(d.model,200,'exact model/version'),configuration:line(d.configuration,1000,'configuration'),protocol:line(d.protocol,1200,'protocol'),limitations:line(d.limitations,700,'limitations')};
}
export function finalizeRun(p,e,b,details,responses,packet,grades){
 validatePlan(p,e,b);
 const d=validateDetails(details);
 check(fingerprint(packet)===fingerprint(blindPacket(p,b,responses)),'Grading packet changed after response collection');
 check(grades?.schemaVersion===1&&grades.packetKey===fingerprint(packet)&&grades.confirmed===true,'Confirm actual grading of matching packet');
 const grader=line(grades.grader,100,'grader attribution');
 const ids=new Set(p.pairs.flatMap(x=>[x.a,x.b])),byId=new Map();
 check(Array.isArray(grades.grades)&&grades.grades.length===ids.size,'Grade every output exactly once');
 for(const g of grades.grades){
  check(g&&ids.has(g.id)&&!byId.has(g.id),'Unknown or duplicate grade');
  check(['pass','fail'].includes(g.outcome),'Explicit pass/fail required: '+g.id);
  byId.set(g.id,{id:g.id,outcome:g.outcome,rationale:line(g.rationale,850,'grade rationale')});
 }
 const audit={schemaVersion:1,plan:p,details:d,responses,gradingPacket:packet,grader,grades:p.pairs.flatMap(x=>[byId.get(x.a),byId.get(x.b)])};
 const auditKey=fingerprint(audit);
 const trials=p.pairs.map(x=>{
  const assisted=byId.get(x[x.assisted]),base=byId.get(x[x.assisted==='a'?'b':'a']);
  return {caseId:x.caseId,repeat:x.repeat,baseline:base.outcome==='pass',withSkill:assisted.outcome==='pass',rationale:'Baseline: '+base.rationale+' | With skill: '+assisted.rationale};
 });
 const run={id:p.id,slug:p.slug,sourceKey:p.sourceKey,date:d.date,reviewer:grader,model:d.model,configuration:d.configuration,protocol:'Offline paired calibration; operator '+d.operator+'. '+d.protocol,limitations:d.limitations+' Public cases; condition labels hidden from grading packet but outputs may reveal them; authenticity requires review.',benchmarkId:p.benchmarkId,benchmarkVersion:p.benchmarkVersion,benchmarkKey:p.benchmarkKey,auditKey,trials};
 validateEvidence({reviews:[],runs:[run]},[e],[b]);
 return {run,audit};
}
