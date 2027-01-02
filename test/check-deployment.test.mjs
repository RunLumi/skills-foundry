import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {checkDeployment} from '../scripts/check-deployment.mjs';
import {securityHeaders} from '../scripts/headers.mjs';

const BASE='https://runlumi.app/skills/';
const REV='a'.repeat(40);
const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');

function makeFixtureRoutes(){
 const slug='sample-skill';
 const colSlug='sample-collection';
 const skillBytes=Buffer.from('---\nname: sample-skill\ndescription: Sample.\n---\nBody\n');
 const skillKey='sha256:'+sha256(skillBytes);
 const guardBytes=Buffer.from('// sample skillguard\n');
 const guardSha=sha256(guardBytes);
 const ogPng=Buffer.alloc(3000);ogPng[0]=0x89;ogPng.write('PNG\r\n\x1a\n',1,'latin1');ogPng.writeUInt32BE(1200,16);ogPng.writeUInt32BE(630,20);
 const zipBytes=Buffer.concat([Buffer.from([0x50,0x4b,0x03,0x04]),Buffer.alloc(24)]);
 const catalog={
  schemaVersion:2,
  skills:[{
   slug,
   manifestUrl:BASE+'skill/'+slug+'/manifest.json',
   sourceKey:skillKey,
   source:{type:'hosted'}
  }],
  collections:[{slug:colSlug,skills:[slug]}]
 };
 const sitemap=`<?xml version="1.0" encoding="UTF-8"?><urlset><url><loc>${BASE}</loc></url><url><loc>${BASE}guard/</loc></url><url><loc>${BASE}skill/${slug}/</loc></url></urlset>`;
 const jsonResp=obj=>new Response(JSON.stringify(obj),{status:200,headers:{...securityHeaders,'content-type':'application/json'}});
 const htmlResp=body=>new Response(body,{status:200,headers:{...securityHeaders,'content-type':'text/html; charset=utf-8'}});
 const textResp=body=>new Response(body,{status:200,headers:{...securityHeaders,'content-type':'text/plain; charset=utf-8'}});
 return new Map([
  ['',()=>htmlResp(`<html><head><link rel="canonical" href="${BASE}"><meta property="og:image" content="${BASE}og/lumi-skills.png"><meta name="twitter:card" content="summary_large_image"></head><body>Lumi Skills</body></html>`)],
  ['og/lumi-skills.png',()=>new Response(ogPng,{status:200,headers:{...securityHeaders,'content-type':'image/png'}})],
  ['catalog.json',()=>jsonResp(catalog)],
  ['sitemap.xml',()=>new Response(sitemap,{status:200,headers:{...securityHeaders,'content-type':'application/xml'}})],
  ['style.css',()=>new Response('body{}',{status:200,headers:{...securityHeaders,'content-type':'text/css; charset=utf-8'}})],
  ['agent-guide/',()=>htmlResp('<html><body>Agent guide</body></html>')],
  ['llms.txt',()=>textResp(`# Lumi Skills\n\n- Catalog: ${BASE}catalog.json\n- SkillGuard: ${BASE}guard/\n`)],
  ['guard/',()=>htmlResp(`<html><head><link rel="canonical" href="${BASE}guard/"></head><body>SkillGuard</body></html>`)],
  ['guard/manifest.json',()=>jsonResp({schemaVersion:1,name:'Lumi SkillGuard',revision:REV,artifact:BASE+'guard/skillguard.mjs.txt',sha256:guardSha})],
  ['guard/skillguard.mjs.txt',()=>textResp(guardBytes)],
  ['skill/'+slug+'/',()=>htmlResp(`<html><head><link rel="canonical" href="${BASE}skill/${slug}/"><meta property="og:image" content="${BASE}og/lumi-skills.png"></head><body>Sample</body></html>`)],
  ['skill/'+slug+'/manifest.json',()=>jsonResp({slug,catalogRevision:REV,source:{key:skillKey},artifact:{url:BASE+'download/'+slug+'/SKILL.txt'}})],
  ['download/'+slug+'/SKILL.txt',()=>textResp(skillBytes)],
  ['collections/'+colSlug+'/manifest.json',()=>jsonResp({schemaVersion:1,collection:colSlug,catalogRevision:REV,catalogUrl:BASE+'collections/'+colSlug+'/',skills:[{slug,includedPath:'skills/'+slug+'/SKILL.md'}]})],
  ['collections/'+colSlug+'/skills.zip',()=>new Response(zipBytes,{status:200,headers:{...securityHeaders,'content-type':'application/zip'}})]
 ]);
}

function makeFetcher(overrides=new Map()){
 const routes=makeFixtureRoutes();
 return async url=>{
  const target=new URL(url);
  if(target.pathname==='/skills')return new Response(null,{status:308,headers:{location:BASE}});
  const rel=target.pathname.startsWith('/skills/')?target.pathname.slice('/skills/'.length):null;
  if(rel!==null&&overrides.has(rel))return overrides.get(rel)();
  if(rel!==null&&routes.has(rel))return routes.get(rel)();
  return new Response('not found',{status:404,headers:securityHeaders});
 };
}

test('checkDeployment validates SkillGuard, llms.txt, skills and collection packs',async()=>{
 const result=await checkDeployment(BASE,{expectedRevision:REV,fetcher:makeFetcher()});
 assert.equal(result.skills,1);
 assert.equal(result.collections,1);
 assert.equal(result.checks,16);
});

test('checkDeployment rejects tampered SkillGuard CLI bytes',async()=>{
 const overrides=new Map([
  ['guard/skillguard.mjs.txt',()=>new Response('// tampered\n',{status:200,headers:{...securityHeaders,'content-type':'text/plain; charset=utf-8'}})]
 ]);
 await assert.rejects(()=>checkDeployment(BASE,{expectedRevision:REV,fetcher:makeFetcher(overrides)}),/SkillGuard artifact hash mismatch/);
});

test('checkDeployment rejects mismatched SkillGuard revision when expectedRevision is set',async()=>{
 const overrides=new Map([
  ['guard/manifest.json',()=>new Response(JSON.stringify({schemaVersion:1,name:'Lumi SkillGuard',revision:'b'.repeat(40),artifact:BASE+'guard/skillguard.mjs.txt',sha256:'0'.repeat(64)}),{status:200,headers:{...securityHeaders,'content-type':'application/json'}})]
 ]);
 await assert.rejects(()=>checkDeployment(BASE,{expectedRevision:REV,fetcher:makeFetcher(overrides)}),/SkillGuard revision mismatch/);
});

test('checkDeployment rejects malformed llms.txt',async()=>{
 const overrides=new Map([
  ['llms.txt',()=>new Response('wrong content',{status:200,headers:{...securityHeaders,'content-type':'text/plain; charset=utf-8'}})]
 ]);
 await assert.rejects(()=>checkDeployment(BASE,{fetcher:makeFetcher(overrides)}),/llms\.txt heading/);
});

test('checkDeployment rejects corrupted collection ZIP archive',async()=>{
 const overrides=new Map([
  ['collections/sample-collection/skills.zip',()=>new Response(Buffer.from('not-a-valid-zip-file-at-all-bytes'),{status:200,headers:{...securityHeaders,'content-type':'application/zip'}})]
 ]);
 await assert.rejects(()=>checkDeployment(BASE,{fetcher:makeFetcher(overrides)}),/invalid ZIP header/);
});

test('checkDeployment rejects mismatched collection revision when expectedRevision is set',async()=>{
 const overrides=new Map([
  ['collections/sample-collection/manifest.json',()=>new Response(JSON.stringify({schemaVersion:1,collection:'sample-collection',catalogRevision:'b'.repeat(40),catalogUrl:BASE+'collections/sample-collection/',skills:[]}),{status:200,headers:{...securityHeaders,'content-type':'application/json'}})]
 ]);
 await assert.rejects(()=>checkDeployment(BASE,{expectedRevision:REV,fetcher:makeFetcher(overrides)}),/Collection revision mismatch/);
});

test('checkDeployment rejects insecure HTTP non-loopback base URL and missing CSP',async()=>{
 await assert.rejects(()=>checkDeployment('http://example.com/skills/',{fetcher:makeFetcher()}),/Expected HTTPS \/skills\/ base/);
 const overrides=new Map([
  ['',()=>new Response(`<html><head><link rel="canonical" href="${BASE}"></head><body>Lumi Skills</body></html>`,{status:200,headers:{'content-type':'text/html; charset=utf-8'}})]
 ]);
 await assert.rejects(()=>checkDeployment(BASE,{fetcher:makeFetcher(overrides)}),/default-src 'none'/);
 const missingAnalyticsHost=new Map([
  ['',()=>new Response(`<html><head><link rel="canonical" href="${BASE}"></head><body>Lumi Skills</body></html>`,{status:200,headers:{...securityHeaders,'Content-Security-Policy':"default-src 'none'; connect-src https://www.google-analytics.com https://*.google-analytics.com; img-src 'self'",'content-type':'text/html; charset=utf-8'}})]
 ]);
 await assert.rejects(()=>checkDeployment(BASE,{fetcher:makeFetcher(missingAnalyticsHost)}),/analytics\.google\.com/);
 const adHostCsp=new Map([
  ['',()=>new Response(`<html><head><link rel="canonical" href="${BASE}"></head><body>Lumi Skills</body></html>`,{status:200,headers:{...securityHeaders,'Content-Security-Policy':securityHeaders['Content-Security-Policy']+' https://doubleclick.net','content-type':'text/html; charset=utf-8'}})]
 ]);
 await assert.rejects(()=>checkDeployment(BASE,{fetcher:makeFetcher(adHostCsp)}),/exclude advertising hosts/);
 const badOg=new Map([
  ['og/lumi-skills.png',()=>new Response(Buffer.from('not a png'),{status:200,headers:{...securityHeaders,'content-type':'image/png'}})]
 ]);
 await assert.rejects(()=>checkDeployment(BASE,{fetcher:makeFetcher(badOg)}),/Invalid OG preview PNG/);
});

test('checkDeployment retries transient 404/503 responses and validates retry bounds',async()=>{
 const baseFetcher=makeFetcher();
 let ogHits=0;
 const flakyFetcher=async(url,init)=>{
  if(new URL(url).pathname==='/skills/og/lumi-skills.png'&&ogHits++<2){
   return new Response('propagating',{status:ogHits===1?404:503,headers:securityHeaders});
  }
  return baseFetcher(url,init);
 };
 const result=await checkDeployment(BASE,{expectedRevision:REV,fetcher:flakyFetcher,retries:2,retryDelayMs:0});
 assert.equal(result.checks,16);
 assert.equal(ogHits,3);
 ogHits=0;
 await assert.rejects(()=>checkDeployment(BASE,{expectedRevision:REV,fetcher:flakyFetcher,retries:0,retryDelayMs:0}),/og\/lumi-skills\.png status/);
 await assert.rejects(()=>checkDeployment(BASE,{fetcher:baseFetcher,retries:6}),/retries must be an integer/);
 await assert.rejects(()=>checkDeployment(BASE,{fetcher:baseFetcher,retryDelayMs:-1}),/retryDelayMs must be an integer/);
});

test('checkDeployment does not retry expected 404 probe',async()=>{
 const baseFetcher=makeFetcher();
 let missingHits=0;
 const trackingFetcher=async(url,init)=>{
  if(new URL(url).pathname.includes('definitely-not-a-real-lumi-skill-404'))missingHits++;
  return baseFetcher(url,init);
 };
 await checkDeployment(BASE,{expectedRevision:REV,fetcher:trackingFetcher,retries:3,retryDelayMs:0});
 assert.equal(missingHits,1);
});

test('checkDeployment retries stale revision and artifact hash during edge propagation',async()=>{
 const baseFetcher=makeFetcher();
 let guardManifestHits=0,guardBytesHits=0;
 const staleOnceFetcher=async(url,init)=>{
  const path=new URL(url).pathname;
  if(path==='/skills/guard/manifest.json'&&guardManifestHits++<2){
   return new Response(JSON.stringify({schemaVersion:1,name:'Lumi SkillGuard',revision:'b'.repeat(40),artifact:BASE+'guard/skillguard.mjs.txt',sha256:'0'.repeat(64)}),{status:200,headers:{...securityHeaders,'content-type':'application/json'}});
  }
  if(path==='/skills/guard/skillguard.mjs.txt'&&guardBytesHits++<1){
   return new Response('// stale cached cli\n',{status:200,headers:{...securityHeaders,'content-type':'text/plain; charset=utf-8'}});
  }
  return baseFetcher(url,init);
 };
 const result=await checkDeployment(BASE,{expectedRevision:REV,fetcher:staleOnceFetcher,retries:2,retryDelayMs:0});
 assert.equal(result.checks,16);
 assert.equal(guardManifestHits,3);
 assert.equal(guardBytesHits,2);
 // Persistent revision mismatch still fails with AssertionError once retries are exhausted.
 guardManifestHits=0;guardBytesHits=0;
 await assert.rejects(()=>checkDeployment(BASE,{expectedRevision:REV,fetcher:staleOnceFetcher,retries:1,retryDelayMs:0}),/SkillGuard revision mismatch/);
 assert.equal(guardManifestHits,2);
});
