import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {BASE,ORIGIN} from './registry.mjs';

const slugPattern=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
export function crc32(bytes){
 let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;
}
const safePath=p=>typeof p==='string'&&/^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/.test(p)&&p.split('/').every(x=>x!=='.'&&x!=='..');
// Deterministic uncompressed ZIP, with fixed DOS timestamp (1980-01-01).
// Only small, explicitly named ordinary text files. No ZIP64, symlinks, or execution.
export function zipTextFiles(files){
 if(!Array.isArray(files)||!files.length||files.length>500)throw Error('Invalid archive size');
 const names=new Set(),locals=[],directory=[];let offset=0;
 for(const {path,content} of files){
  const folded=typeof path==='string'?path.toLowerCase():'';
  if(!safePath(path)||names.has(folded))throw Error('Unsafe or duplicate archive path');
  names.add(folded);
  const name=Buffer.from(path,'ascii'),data=Buffer.isBuffer(content)?content:Buffer.from(content,'utf8');
  if(name.length>240||data.length>1024*1024||offset+30+name.length+data.length>32*1024*1024)throw Error('Archive limits exceeded');
  const crc=crc32(data);
  const local=Buffer.alloc(30);local.writeUInt32LE(0x04034b50,0);local.writeUInt16LE(20,4);local.writeUInt16LE(0x21,12);
  local.writeUInt32LE(crc,14);local.writeUInt32LE(data.length,18);local.writeUInt32LE(data.length,22);local.writeUInt16LE(name.length,26);
  const central=Buffer.alloc(46);central.writeUInt32LE(0x02014b50,0);central.writeUInt16LE(20,4);central.writeUInt16LE(20,6);central.writeUInt16LE(0x21,14);central.writeUInt32LE(crc,16);central.writeUInt32LE(data.length,20);central.writeUInt32LE(data.length,24);central.writeUInt16LE(name.length,28);central.writeUInt32LE(offset,42);
  locals.push(local,name,data);directory.push(central,name);offset+=local.length+name.length+data.length;
 }
 const dir=Buffer.concat(directory),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(files.length,8);end.writeUInt16LE(files.length,10);end.writeUInt32LE(dir.length,12);end.writeUInt32LE(offset,16);
 return Buffer.concat([...locals,dir,end]);
}
export function collectionPack(collection,entries,{root=process.cwd(),revision='main'}={}){
 if(!slugPattern.test(collection.slug)||!Array.isArray(collection.skills)||!collection.skills.length||new Set(collection.skills).size!==collection.skills.length)throw Error('Invalid pack');
 const map=new Map(entries.map(e=>[e.slug,e]));
 const manifest={schemaVersion:1,collection:collection.slug,title:collection.title,description:collection.description,catalogRevision:revision,catalogUrl:ORIGIN+BASE+'collections/'+collection.slug+'/',skills:[]};
 const files=[];
 for(const slug of collection.skills){
  if(!slugPattern.test(slug)||!map.has(slug))throw Error('Unknown pack skill');
  const e=map.get(slug),hosted=e.source.type==='hosted';
  const item={slug:e.slug,name:e.name,author:e.author,license:e.license,declaredCapabilities:e.permissions,sourceType:e.source.type,sourceUrl:e.sourceUrl,sourceKey:e.sourceKey,reviewStatus:e.evidence.status,evaluationRunCount:e.evidence.runs.length,includedPath:null};
  if(hosted){
   const path='skills/'+e.slug+'/SKILL.md';
   const bytes=readFileSync(join(root,path));
   if('sha256:'+createHash('sha256').update(bytes).digest('hex')!==e.sourceKey)throw Error('Source changed while building pack');
   item.includedPath=path;files.push({path,content:bytes});
  }
  manifest.skills.push(item);
 }
 const text=JSON.stringify(manifest,null,2)+'\n';
 if(!files.length)return {manifest,text,archive:null};
 files.unshift({path:'manifest.json',content:text},{path:'README.txt',content:'Lumi Skills collection\n\nReview each skill before using it. This archive contains exact hosted instruction text only, not an installer. External entries are references in manifest.json, not included files. Declared capabilities are not enforcement. Review and evaluation records do not guarantee safety or effectiveness. Install only into your chosen agent according to its documentation. Do not grant unnecessary permissions.\n'},{path:'LICENSE',content:readFileSync(join(root,'LICENSE'))});
 return {manifest,text,archive:zipTextFiles(files)};
}
