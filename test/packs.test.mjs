import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash,webcrypto} from 'node:crypto';
import {crc32,zipTextFiles,collectionPack} from '../scripts/packs.mjs';
import {loadRegistry} from '../scripts/registry.mjs';
import {loadEvidence,evidenceFor} from '../scripts/evidence.mjs';
import {verifyBytes,expectedFingerprint} from '../website/verify-core.js';
function localFiles(zip){
 const result=new Map();let i=0;
 while(zip.readUInt32LE(i)===0x04034b50){
  assert.equal(zip.readUInt16LE(i+8),0);
  const size=zip.readUInt32LE(i+18),nl=zip.readUInt16LE(i+26),xl=zip.readUInt16LE(i+28);
  const name=zip.subarray(i+30,i+30+nl).toString('ascii'),start=i+30+nl+xl,data=zip.subarray(start,start+size);
  assert.equal(crc32(data),zip.readUInt32LE(i+14));result.set(name,data);i=start+size;
 }
 assert.equal(zip.readUInt32LE(i),0x02014b50);
 assert.equal(zip.readUInt32LE(zip.length-22),0x06054b50);
 assert.equal(zip.readUInt32LE(zip.length-6),i);
 assert.equal(zip.readUInt16LE(zip.length-12),result.size);
 return result;
}
test('deterministic ZIP, standard CRC32 and safe paths',()=>{
 assert.equal(crc32(Buffer.from('123456789')),0xcbf43926);
 const files=[{path:'skills/example/SKILL.md',content:'hello'}];
 const archive=zipTextFiles(files);
 assert.deepEqual(archive,zipTextFiles(files));
 assert.equal(localFiles(archive).get(files[0].path).toString(),'hello');
 for(const path of ['../escape','/absolute','a/../b','a\\b','a//b'])assert.throws(()=>zipTextFiles([{path,content:'x'}]));
 assert.throws(()=>zipTextFiles([...files,...files]));
 assert.throws(()=>zipTextFiles([{path:'skills/example/SKILL.md',content:'a'},{path:'skills/example/skill.md',content:'b'}]),/duplicate/i);
 const megabyte=Buffer.alloc(1024*1024,0x61);
 const nearLimit=Array.from({length:32},(_,i)=>({path:'f'+String(i).padStart(2,'0')+'.txt',content:megabyte}));
 assert.throws(()=>zipTextFiles(nearLimit),/Archive limits exceeded/);
});
test('collection archive preserves exact source, manifest and license, never includes external instructions',()=>{
 const entries=loadRegistry(),{benchmarks,data}=loadEvidence(entries);
 const hosted=entries.filter(e=>e.source.type==='hosted').map(e=>({...e,evidence:evidenceFor(e,benchmarks,data)}))[0];
 const external={slug:'external-example',name:'External',author:'Other',license:'MIT',permissions:[],source:{type:'external'},sourceUrl:'https://github.com/example/project/blob/'+'a'.repeat(40)+'/SKILL.md',sourceKey:'https://github.com/example/project/blob/'+'a'.repeat(40)+'/SKILL.md',evidence:{status:'unreviewed',runs:[]}};
 const c={slug:'example',title:'Example',description:'Example',skills:[hosted.slug,external.slug]};
 const pack=collectionPack(c,[hosted,external],{revision:'a'.repeat(40)}),files=localFiles(pack.archive);
 const manifest=JSON.parse(files.get('manifest.json').toString());
 assert.deepEqual(manifest,pack.manifest);
 assert.equal(files.size,4);assert.equal(manifest.skills[1].includedPath,null);
 const path=manifest.skills[0].includedPath;
 assert.deepEqual(files.get(path),readFileSync(path));
 assert.equal('sha256:'+createHash('sha256').update(files.get(path)).digest('hex'),hosted.sourceKey);
 assert.equal(collectionPack({...c,skills:[external.slug]},[external]).archive,null);
});
test('local byte verifier detects edits, including line endings',async()=>{
 const original=Buffer.from('abc\n'),expected='sha256:'+createHash('sha256').update(original).digest('hex');
 assert.equal((await verifyBytes(original,expected,webcrypto)).matches,true);
 assert.equal((await verifyBytes(Buffer.from('abc\r\n'),expected,webcrypto)).matches,false);
 assert.equal(expectedFingerprint(expected.toUpperCase()),expected);
 assert.equal(expectedFingerprint('abc'),null);
 await assert.rejects(verifyBytes(original,'not-a-hash',webcrypto));
});
