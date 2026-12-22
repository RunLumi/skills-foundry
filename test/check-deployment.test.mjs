import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync,statSync} from 'node:fs';
import {extname,join,resolve,sep} from 'node:path';
import {checkDeployment} from '../scripts/check-deployment.mjs';
import {securityHeaders} from '../scripts/headers.mjs';

const DIST=resolve('dist');
const BASE='https://runlumi.app/skills/';
const TYPES={
 '.html':'text/html; charset=utf-8',
 '.css':'text/css; charset=utf-8',
 '.js':'text/javascript; charset=utf-8',
 '.json':'application/json',
 '.xml':'application/xml',
 '.svg':'image/svg+xml',
 '.txt':'text/plain; charset=utf-8',
 '.zip':'application/zip',
 '.woff2':'font/woff2'
};

function makeDistFetcher(overrides=new Map()){
 return async url=>{
  const target=new URL(url);
  if(target.pathname==='/skills')return new Response(null,{status:308,headers:{location:BASE}});
  const rel=target.pathname.startsWith('/skills/')?target.pathname.slice('/skills/'.length):null;
  if(rel!==null&&overrides.has(rel))return overrides.get(rel)();
  if(rel===null)return new Response('not found',{status:404,headers:securityHeaders});
  let filePath=resolve(DIST,rel);
  if(filePath!==DIST&&!filePath.startsWith(DIST+sep))return new Response('not found',{status:404,headers:securityHeaders});
  if(existsSync(filePath)&&statSync(filePath).isDirectory())filePath=join(filePath,'index.html');
  const type=TYPES[extname(filePath)];
  if(!existsSync(filePath)||!type)return new Response('not found',{status:404,headers:securityHeaders});
  return new Response(readFileSync(filePath),{status:200,headers:{...securityHeaders,'content-type':type}});
 };
}

test('checkDeployment validates built dist including SkillGuard, llms.txt and collection packs',async()=>{
 execFileSync(process.execPath,['scripts/build.mjs'],{stdio:'pipe'});
 const catalog=JSON.parse(readFileSync(join(DIST,'catalog.json'),'utf8'));
 const result=await checkDeployment(BASE,{fetcher:makeDistFetcher()});
 assert.equal(result.skills,catalog.skills.length);
 assert.equal(result.collections,catalog.collections.length);
 assert.ok(result.checks>catalog.skills.length*3+catalog.collections.length*2);
});

test('checkDeployment rejects tampered SkillGuard CLI bytes',async()=>{
 execFileSync(process.execPath,['scripts/build.mjs'],{stdio:'pipe'});
 const overrides=new Map([
  ['guard/skillguard.mjs.txt',()=>new Response('// tampered\n',{status:200,headers:{...securityHeaders,'content-type':'text/plain; charset=utf-8'}})]
 ]);
 await assert.rejects(()=>checkDeployment(BASE,{fetcher:makeDistFetcher(overrides)}),/SkillGuard artifact hash mismatch/);
});

test('checkDeployment rejects mismatched SkillGuard revision when expectedRevision is set',async()=>{
 execFileSync(process.execPath,['scripts/build.mjs'],{stdio:'pipe'});
 const manifest=JSON.parse(readFileSync(join(DIST,'guard/manifest.json'),'utf8'));
 const expected='0'.repeat(40);
 const overrides=new Map([
  ['guard/manifest.json',()=>new Response(JSON.stringify({...manifest,revision:'1'.repeat(40)}),{status:200,headers:{...securityHeaders,'content-type':'application/json'}})]
 ]);
 await assert.rejects(()=>checkDeployment(BASE,{expectedRevision:expected,fetcher:makeDistFetcher(overrides)}),/SkillGuard revision mismatch/);
});

test('checkDeployment rejects malformed llms.txt',async()=>{
 execFileSync(process.execPath,['scripts/build.mjs'],{stdio:'pipe'});
 const overrides=new Map([
  ['llms.txt',()=>new Response('wrong content',{status:200,headers:{...securityHeaders,'content-type':'text/plain; charset=utf-8'}})]
 ]);
 await assert.rejects(()=>checkDeployment(BASE,{fetcher:makeDistFetcher(overrides)}),/llms\.txt heading/);
});

test('checkDeployment rejects corrupted collection ZIP archive',async()=>{
 execFileSync(process.execPath,['scripts/build.mjs'],{stdio:'pipe'});
 const catalog=JSON.parse(readFileSync(join(DIST,'catalog.json'),'utf8'));
 const slug=catalog.collections[0].slug;
 const overrides=new Map([
  ['collections/'+slug+'/skills.zip',()=>new Response(Buffer.from('not-a-valid-zip-file-at-all-bytes'),{status:200,headers:{...securityHeaders,'content-type':'application/zip'}})]
 ]);
 await assert.rejects(()=>checkDeployment(BASE,{fetcher:makeDistFetcher(overrides)}),/invalid ZIP header/);
});

test('checkDeployment rejects insecure HTTP non-loopback base URL and missing CSP',async()=>{
 await assert.rejects(()=>checkDeployment('http://example.com/skills/',{fetcher:makeDistFetcher()}),/Expected HTTPS \/skills\/ base/);
 const overrides=new Map([
  ['',()=>new Response(readFileSync(join(DIST,'index.html')),{status:200,headers:{'content-type':'text/html; charset=utf-8'}})]
 ]);
 await assert.rejects(()=>checkDeployment(BASE,{fetcher:makeDistFetcher(overrides)}),/default-src 'none'/);
});
