import {mkdirSync,lstatSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {loadRegistry} from './registry.mjs';
import {loadEvidence,validateEvidence} from './evidence.mjs';
import {createPlan,validRunId,validatePlan,operatorTasks,responseTemplate,blindPacket,gradeTemplate,finalizeRun,validateDetails,fingerprint} from './eval-kit.mjs';
const home='.eval-workspace';
const entries=loadRegistry(),{benchmarks,data}=loadEvidence(entries);
const json=(p,v)=>writeFileSync(p,JSON.stringify(v,null,2)+'\n',{flag:'wx',mode:0o600});
const directory=p=>{const s=lstatSync(p);if(!s.isDirectory()||s.isSymbolicLink())throw Error('Expected ordinary directory: '+p);};
const bytes=(p,max=16*1024*1024)=>{const s=lstatSync(p);if(!s.isFile()||s.isSymbolicLink()||s.size>max)throw Error('Invalid or oversized file: '+p);return readFileSync(p);};
const read=p=>JSON.parse(bytes(p).toString('utf8'));
const hash=b=>'sha256:'+createHash('sha256').update(b).digest('hex');
const dirFor=id=>{if(!validRunId(id))throw Error('Invalid run ID');return join(home,id);};
const [command,a,b,c,...rest]=process.argv.slice(2);
try{
 if(command==='list'&&a===undefined){
  for(const s of benchmarks)console.log(s.id+' — '+s.cases.length+' public cases');
 }else if(command==='prepare'&&a&&b&&c&&!rest.length){
  if(!/^[1-9]\d*$/.test(c))throw Error('Repeats must be a positive integer');
  const suite=benchmarks.find(s=>s.id===a);if(!suite)throw Error('Unknown benchmark: '+a);
  const entry=entries.find(s=>s.slug===suite.slug);
  if([...data.runs,...data.reviews].some(r=>r.id===b))throw Error('Run ID already published');
  const dir=dirFor(b),plan=createPlan(entry,suite,b,Number(c));
  const skill=bytes(join('skills',entry.slug,'SKILL.md'),65536);
  if(hash(skill)!==plan.sourceKey)throw Error('Skill changed during preparation');
  let hasHome=true;try{lstatSync(home);}catch(e){if(e.code==='ENOENT')hasHome=false;else throw e;}
  if(!hasHome)mkdirSync(home,{mode:0o700});directory(home);mkdirSync(dir,{mode:0o700});
  writeFileSync(join(dir,'SKILL.md'),skill,{flag:'wx',mode:0o600});
  json(join(dir,'plan.private.json'),plan);
  json(join(dir,'details.json'),{schemaVersion:1,date:'',operator:'',model:'',configuration:'',protocol:'',limitations:''});
  json(join(dir,'operator.json'),operatorTasks(plan,suite));json(join(dir,'responses.json'),responseTemplate(plan));
  console.log('Prepared '+plan.pairs.length+' pairs in '+dir+' (ignored by Git). Fill details before running. Keep plan/operator files away from grader.');
 }else if(['blind','finalize'].includes(command)&&a&&b===undefined){
  const dir=dirFor(a);directory(home);directory(dir);
  const p=read(join(dir,'plan.private.json'));if(p.id!==a)throw Error('Run directory/plan mismatch');
  const e=entries.find(s=>s.slug===p.slug),suite=benchmarks.find(s=>s.id===p.benchmarkId);
  if(!e||!suite)throw Error('Skill or benchmark no longer in catalog');
  validatePlan(p,e,suite);
  if(hash(bytes(join(dir,'SKILL.md'),65536))!==p.sourceKey)throw Error('Prepared skill file changed');
  const details=read(join(dir,'details.json')),responses=read(join(dir,'responses.json'));validateDetails(details);
  if(command==='blind'){
   const packet=blindPacket(p,suite,responses);
   if(['blind.json','grades.json'].some(x=>existsSync(join(dir,x))))throw Error('Grading artifacts already exist; use new run ID if restarting');
   json(join(dir,'blind.json'),packet);json(join(dir,'grades.json'),gradeTemplate(packet));
   console.log('Give only blind.json and grades.json to separate grader. Grade all outputs before revealing conditions.');
  }else{
   const {run,audit}=finalizeRun(p,e,suite,details,responses,read(join(dir,'blind.json')),read(join(dir,'grades.json')));
   validateEvidence({reviews:data.reviews,runs:[...data.runs,run]},entries,benchmarks);
   if(['draft-evidence.json','audit.json'].some(x=>existsSync(join(dir,x))))throw Error('Draft already exists; never overwrite evidence');
   json(join(dir,'audit.json'),audit);json(join(dir,'draft-evidence.json'),run);
   console.log('Local draft: '+dir+'/draft-evidence.json; audit '+fingerprint(audit)+'. Review privacy and authenticity before sharing. Nothing published.');
  }
 }else throw Error('Usage: npm run eval:kit -- list | prepare <benchmark-id> <run-id> <repeats> | blind <run-id> | finalize <run-id>');
}catch(e){console.error(e.message);process.exitCode=1;}
