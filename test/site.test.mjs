import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {loadRegistry} from '../scripts/registry.mjs';
import {loadEvidence,evidenceFor,benchmarkKey} from '../scripts/evidence.mjs';
test('static build has valid local links, canonical URLs, exact downloads and no fabricated results',()=>{
 execFileSync(process.execPath,['scripts/build.mjs'],{stdio:'pipe'});
 const read=p=>readFileSync(join('dist',p),'utf8');
 const catalog=JSON.parse(read('catalog.json'));
 assert.equal(catalog.schemaVersion,2);
 const sitemap=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 assert.ok(sitemap.length>=18);
 const origin='https://runlumi.app/skills/';
 assert.equal(new Set(sitemap).size,sitemap.length);
 function file(path){
  const target=join('dist',path);
  assert.ok(existsSync(target),'Missing target '+target);
  return statSync(target).isDirectory()?join(target,'index.html'):target;
 }
 for(const url of sitemap){
  assert.ok(url.startsWith(origin));
  const html=readFileSync(file(url.slice(origin.length)),'utf8');
  assert.ok(html.includes('rel="canonical" href="'+url+'"'));
  for(const m of html.matchAll(/(?:href|src)="(\/skills\/[^"?#]*)"/g))file(m[1].slice('/skills/'.length));
 }
 for(const e of catalog.skills){
  assert.ok(e.sourceKey);
  assert.equal(e.manifestUrl,origin+'skill/'+e.slug+'/manifest.json');
  const manifest=JSON.parse(read('skill/'+e.slug+'/manifest.json'));
  assert.equal(manifest.slug,e.slug);assert.equal(manifest.source.key,e.sourceKey);
  assert.equal(manifest.evidence.status,e.evidence.status);
  if(e.source.type==='hosted')assert.equal(manifest.artifact.sha256,e.sourceKey.slice(7));else assert.equal(manifest.artifact,null);
  if(e.source.type==='hosted'){
   const download=readFileSync(file('download/'+e.slug+'/SKILL.txt'));
   assert.equal('sha256:'+createHash('sha256').update(download).digest('hex'),e.sourceKey);
  }
  const entries=loadRegistry();const {benchmarks,data}=loadEvidence(entries);const expected=evidenceFor(entries.find(x=>x.slug===e.slug),benchmarks,data);assert.equal(e.evidence.runCount,expected.runs.length);assert.equal(e.evidence.reviewCount,expected.reviews.length);
 }
 const suites=JSON.parse(read('benchmarks.json')).benchmarks;
 for(const b of suites){
  const packet=JSON.parse(read('benchmarks/'+b.id+'/packet.json'));
  const item=catalog.skills.find(x=>x.slug===b.slug);
  assert.equal(packet.skill.sourceKey,item.sourceKey);
  assert.equal(packet.benchmark.benchmarkKey,benchmarkKey(b));
  assert.ok(read('benchmarks/'+b.id+'/evaluate/index.html').includes('data-packet='));
 }
 for(const c of catalog.collections){
  const manifest=JSON.parse(read('collections/'+c.slug+'/manifest.json'));
  assert.deepEqual(manifest.skills.map(s=>s.slug),c.skills);
  for(const item of manifest.skills)assert.equal(item.sourceKey,catalog.skills.find(e=>e.slug===item.slug).sourceKey);
  if(manifest.skills.some(s=>s.includedPath))assert.ok(existsSync('dist/collections/'+c.slug+'/skills.zip'));
 }
 const guard=JSON.parse(read('guard/manifest.json'));
 const guardBytes=readFileSync('dist/guard/skillguard.mjs.txt');
 assert.deepEqual(guardBytes,readFileSync('tools/skillguard.mjs'));
 assert.equal(guard.sha256,createHash('sha256').update(guardBytes).digest('hex'));
 assert.ok(read('guard/index.html').includes('node skillguard.mjs check'));
 assert.ok(read('guard/index.html').includes('node skillguard.mjs diff --against ../trusted-base --project ../candidate'));
 assert.ok(read('guard/index.html').includes('/docs/ci-integration.md'));
 assert.ok(read('guard/index.html').includes('canonical aliases without following them'));
 assert.ok(read('guard/index.html').includes('GitHub Actions job summary'));
 assert.ok(read('agent-guide/index.html').includes('Discover → inspect → retrieve → approve'));
 assert.ok(read('index.html').includes('evidence-filter'));
 assert.ok(read('compare/index.html').includes('compare-root'));
 assert.ok(read('verify/index.html').includes('verify-file'));
 assert.ok(read('create/index.html').includes('Prepare files'));
 assert.ok(read('404.html').includes('content="noindex"'));
 assert.ok(read('index.html').includes('Search skills'));
 assert.ok(read('submit/index.html').includes('Prepare nomination details'));
 assert.ok(read('lint/index.html').includes('Nothing is uploaded or executed'));
 assert.ok(!read('index.html').includes('Verified safe'));
 const ogPng=readFileSync(file('og/lumi-skills.png'));
 assert.equal(ogPng.subarray(1,4).toString('latin1'),'PNG');
 assert.deepEqual([ogPng.readUInt32BE(16),ogPng.readUInt32BE(20)],[1200,630]);
 assert.ok(ogPng.length<200_000,'OG preview PNG stays compact for chat apps');
 for(const url of sitemap){
  const html=readFileSync(file(url.slice(origin.length)),'utf8');
  assert.ok(html.includes('property="og:image" content="'+origin+'og/lumi-skills.png"'),url+' missing og:image');
  assert.ok(html.includes('name="twitter:card" content="summary_large_image"'),url+' missing twitter:card');
 }
 const headers=read('_headers');
 const directive=name=>headers.match(new RegExp('Content-Security-Policy: .*?'+name+' ([^;]+)'))?.[1].split(' ')??[];
 assert.ok(directive('script-src').includes('https://www.googletagmanager.com'));
 for(const name of ['connect-src','img-src']){
  for(const host of ['https://www.google-analytics.com','https://region1.google-analytics.com','https://*.google-analytics.com','https://analytics.google.com','https://*.analytics.google.com']){
   assert.ok(directive(name).includes(host),name+' missing '+host);
  }
 }
 assert.ok(!/doubleclick|google\.com\/ads|\*\.google\.com|www\.google\.com/.test(headers),'CSP must exclude advertising hosts');
});
