import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {LINE_CONTROL} from '../website/workbench-core.js';
const plain=(v,max)=>typeof v==='string'&&v.length>0&&v.length<=max&&v.trim()===v&&!LINE_CONTROL.test(v);
export function validateDiscovery(data,entries){
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Discovery metadata must be an object');
 const slugs=new Set(entries.map(e=>e.slug));
 for(const [slug,d] of Object.entries(data)){
  if(!slugs.has(slug)||!d||typeof d!=='object'||Array.isArray(d)||Object.keys(d).length!==2||!Object.hasOwn(d,'aliases')||!Object.hasOwn(d,'example')||!Array.isArray(d.aliases)||d.aliases.length>12||d.aliases.some(a=>!plain(a,80))||new Set(d.aliases.map(a=>a.toLowerCase())).size!==d.aliases.length||!plain(d.example,300))throw Error('Invalid discovery metadata: '+slug);
 }
 return data;
}
export function loadDiscovery(entries,root=process.cwd()){
 return validateDiscovery(JSON.parse(readFileSync(join(root,'registry/discovery.json'),'utf8')),entries);
}
export function manifestFor(e,benchmarks,revision,base){
 const prefix=base+'skill/'+e.slug+'/';
 return {
  schemaVersion:1,catalogRevision:revision,slug:e.slug,name:e.name,description:e.description,category:e.category,author:e.author,license:e.license,
  page:prefix,source:{...e.source,url:e.sourceUrl,key:e.sourceKey},
  artifact:e.source.type==='hosted'?{url:base+'download/'+e.slug+'/SKILL.txt',filename:'SKILL.md',sha256:e.sourceKey.slice(7),mediaType:'text/plain'}:null,
  declaredCapabilities:e.permissions,discovery:e.discovery??null,
  evidence:{status:e.evidence.status,reviews:e.evidence.reviews,runs:e.evidence.runs,historyCount:e.evidence.historyCount},
  benchmarks:benchmarks.filter(b=>b.slug===e.slug).map(b=>({id:b.id,version:b.version,url:base+'benchmarks/'+b.id+'/',packet:base+'benchmarks/'+b.id+'/packet.json'})),
  limitations:['A catalog record is not authorization to run a skill.','Declared capabilities are not enforced permissions.','A byte match is not proof of safety, authorship or effectiveness.','External skills are references; Lumi does not mirror or execute them.']
 };
}
