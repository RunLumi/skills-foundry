import {lintSkill} from './skill-lint.js';

export const categories=['engineering','growth','research','productivity','design'];
const slug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const sha=/^sha256:[a-f0-9]{64}$/;
// Matches UNSAFE_CONTROL in tools/skillguard.mjs and website/skill-lint.js (ZWNJ/ZWJ remain allowed).
export const LINE_CONTROL=/[\x00-\x1f\x7f-\x9f\u061c\u200e\u200f\u2028-\u202e\u2066-\u2069]/;
const githubSource=/^https:\/\/github\.com\/([A-Za-z0-9][A-Za-z0-9-]{0,38})\/([A-Za-z0-9_.-]+)\/blob\/[a-f0-9]{40}\/((?:[A-Za-z0-9_.-]+\/)*)SKILL\.md$/;
export function validSourceKey(value){
 if(typeof value!=='string')return false;
 if(sha.test(value))return true;
 const m=githubSource.exec(value);
 if(!m||m[2]==='.'||m[2]==='..')return false;
 return !m[3]||m[3].slice(0,-1).split('/').every(seg=>seg!=='.'&&seg!=='..');
}
const plain=(value,max,label)=>{
 if(typeof value!=='string')throw Error(label+' is required.');
 const s=value.trim();
 if(!s||s.length>max||LINE_CONTROL.test(s))throw Error(label+' must be 1–'+max+' characters on one line.');
 return s;
};
const date=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
const cleanSlug=(value,label)=>{const s=plain(value,64,label);if(!slug.test(s))throw Error(label+' must be lowercase kebab-case.');return s;};
export function makeSubmission(input){
 const name=cleanSlug(input.slug,'Skill slug');
 const title=plain(input.name,100,'Display name');
 const description=plain(input.description,500,'Description');
 const author=plain(input.author,100,'Author');
 if(!categories.includes(input.category))throw Error('Choose a category.');
 if(input.licenseAccepted!==true)throw Error('Confirm you can contribute these instructions under the MIT license.');
 const body=typeof input.body==='string'?input.body.trim():'';
 if(!body)throw Error('Write the skill instructions.');
 const permissions=typeof input.permissions==='string'?input.permissions.split(/\r?\n/).map(x=>x.trim()).filter(Boolean):[];
 if(permissions.length>20||permissions.some(x=>x.length>150||LINE_CONTROL.test(x)))throw Error('Use up to 20 capability declarations, 150 characters each.');
 const markdown='---\nname: '+name+'\ndescription: '+description+'\n---\n\n'+body+'\n';
 const lint=lintSkill(markdown,name);
 if(lint.errors.length)throw Error(lint.errors.join(' '));
 const entry={slug:name,name:title,description,category:input.category,author,license:'MIT',permissions:[...new Set(permissions)],source:{type:'hosted'},review:'unreviewed'};
 return {path:'skills/'+name+'/SKILL.md',markdown,entry};
}
export function makeEvaluation(packet, input){
 if(!packet||!packet.benchmark||!packet.skill)throw Error('Missing evaluation packet.');
 const b=packet.benchmark,s=packet.skill;
 if(!sha.test(b.benchmarkKey)||!validSourceKey(s.sourceKey)||typeof s.slug!=='string'||!slug.test(s.slug)||typeof b.id!=='string'||b.id.length>64||!slug.test(b.id)||!Number.isSafeInteger(b.version)||b.version<=0||!Array.isArray(b.cases)||b.cases.length<3||b.cases.length>100||b.slug!==s.slug||new Set(b.cases.map(c=>typeof c?.id==='string'&&slug.test(c.id)?c.id:null)).size!==b.cases.length||b.cases.some(c=>typeof c?.id!=='string'||!slug.test(c.id)))throw Error('Invalid evaluation packet.');
 const id=cleanSlug(input.id,'Run ID');
 if(!date(input.date))throw Error('Enter a valid date.');
 const reviewer=plain(input.reviewer,100,'Reviewer');
 const model=plain(input.model,200,'Model/version');
 const protocol=plain(input.protocol,2000,'Protocol');
 const configuration=plain(input.configuration,1000,'Configuration');
 const limitations=plain(input.limitations,1000,'Limitations');
 if(input.confirmed!==true)throw Error('Confirm that both conditions were actually run and the evidence is sanitized.');
 if(!Array.isArray(input.trials)||input.trials.length!==b.cases.length)throw Error('Record one pair for every public case.');
 const cases=new Map(input.trials.map(t=>[t.caseId,t]));
 if(cases.size!==b.cases.length)throw Error('Duplicate or missing cases.');
 const trials=b.cases.map(c=>{
  const t=cases.get(c.id);
  if(!t||!['pass','fail'].includes(t.baseline)||!['pass','fail'].includes(t.withSkill))throw Error('Record both outcomes for '+c.id+'.');
  return {caseId:c.id,repeat:1,baseline:t.baseline==='pass',withSkill:t.withSkill==='pass',rationale:plain(t.rationale,2000,'Evidence for '+c.id)};
 });
 return {id,slug:s.slug,sourceKey:s.sourceKey,date:input.date,reviewer,limitations,model,protocol,configuration,benchmarkId:b.id,benchmarkVersion:b.version,benchmarkKey:b.benchmarkKey,trials};
}
