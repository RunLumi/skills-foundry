import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const canonical='https://runlumi.app/skills/';
export async function checkDeployment(base=canonical,{expectedRevision,fetcher=fetch,retries=0,retryDelayMs=2000}={}){
 const root=new URL(base);
 if(root.pathname!=='/skills/'||root.search||root.hash||root.username||root.password||!(root.protocol==='https:'||(root.protocol==='http:'&&['127.0.0.1','localhost'].includes(root.hostname))))throw Error('Expected HTTPS /skills/ base or a loopback preview');
 if(!Number.isInteger(retries)||retries<0||retries>5)throw Error('retries must be an integer between 0 and 5');
 if(!Number.isInteger(retryDelayMs)||retryDelayMs<0||retryDelayMs>30000)throw Error('retryDelayMs must be an integer between 0 and 30000');
 const checks=[];
 function retryable(actual,expected,message){
  return {retryable:true,cause:new assert.AssertionError({message,actual,expected,operator:'strictEqual'})};
 }
 async function request(path,status=200,type,validate){
  const url=new URL(path,root);
  assert.equal(url.origin,root.origin,'Unexpected origin');
  for(let attempt=0;attempt<=retries;attempt++){
   const res=await fetcher(url,{redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(15000)});
   if(status===200&&res.status!==status&&attempt<retries&&[404,502,503,504].includes(res.status)){
    await res.arrayBuffer().catch(()=>{});
    if(retryDelayMs>0)await new Promise(r=>setTimeout(r,retryDelayMs*(attempt+1)));
    continue;
   }
   assert.equal(res.status,status,path+' status');
   if(type)assert.match(res.headers.get('content-type')??'',type,path+' content type');
   if(!validate){checks.push(path||'/skills/');return res;}
   try{
    const value=await validate(res);
    checks.push(path||'/skills/');
    return value;
   }catch(err){
    if(err?.retryable){
     if(attempt<retries){
      if(retryDelayMs>0)await new Promise(r=>setTimeout(r,retryDelayMs*(attempt+1)));
      continue;
     }
     throw err.cause;
    }
    throw err;
   }
  }
 }
 const exact=await fetcher(new URL('/skills',root),{redirect:'manual',signal:AbortSignal.timeout(15000)});
 if(exact.status!==200){assert.ok([301,302,307,308].includes(exact.status),'Exact path must redirect or resolve');const location=exact.headers.get('location');assert.ok(location);assert.equal(new URL(location,root).href,root.href);}
 const home=await request('',200,/text\/html/);
 const csp=home.headers.get('content-security-policy')??'';
 assert.match(csp,/default-src 'none'/);
 const directive=name=>csp.match(new RegExp('(?:^|;\\s*)'+name+' ([^;]+)'))?.[1].split(' ')??[];
 for(const name of ['connect-src','img-src'])for(const host of ['https://*.google-analytics.com','https://analytics.google.com','https://*.analytics.google.com'])assert.ok(directive(name).includes(host),name+' must allow '+host);
 assert.ok(!/doubleclick|google\.com\/ads|\*\.google\.com|www\.google\.com/.test(csp),'CSP must exclude advertising hosts');
 const html=await home.text();assert.ok(html.includes('rel="canonical" href="'+canonical+'"'));assert.ok(html.includes('Lumi Skills'));
 const ogUrl=canonical+'og/lumi-skills.png';
 assert.ok(html.includes('property="og:image" content="'+ogUrl+'"'),'og:image tag');
 assert.ok(html.includes('name="twitter:card" content="summary_large_image"'),'twitter:card tag');
 const ogPng=Buffer.from(await (await request('og/lumi-skills.png',200,/image\/png/)).arrayBuffer());
 assert.ok(ogPng.length>1024&&ogPng.length<200_000&&ogPng.subarray(1,4).toString('latin1')==='PNG'&&ogPng.readUInt32BE(16)===1200&&ogPng.readUInt32BE(20)===630,'Invalid OG preview PNG');
 const catalog=await (await request('catalog.json',200,/application\/json/)).json();
 assert.equal(catalog.schemaVersion,2);assert.ok(catalog.skills.length>0);
 const sitemap=await (await request('sitemap.xml',200,/xml/)).text();assert.ok(sitemap.includes('<loc>'+canonical+'</loc>'));
 await request('style.css',200,/text\/css/);
 await request('agent-guide/',200,/text\/html/);
 const llms=await (await request('llms.txt',200,/text\/plain/)).text();
 assert.ok(llms.startsWith('# Lumi Skills'),'llms.txt heading');
 assert.ok(llms.includes(canonical+'catalog.json'),'llms.txt catalog link');
 assert.ok(llms.includes(canonical+'guard/'),'llms.txt SkillGuard link');
 const guardPage=await (await request('guard/',200,/text\/html/)).text();
 assert.ok(guardPage.includes('rel="canonical" href="'+canonical+'guard/"'),'guard canonical');
 assert.ok(sitemap.includes('<loc>'+canonical+'guard/</loc>'),'guard sitemap entry');
 const guardManifest=await request('guard/manifest.json',200,/application\/json/,async res=>{
  const m=await res.json();
  assert.equal(m.schemaVersion,1,'guard manifest schemaVersion');
  assert.equal(m.artifact,canonical+'guard/skillguard.mjs.txt','guard artifact url');
  assert.match(m.sha256,/^[a-f0-9]{64}$/,'guard manifest sha256');
  if(expectedRevision&&m.revision!==expectedRevision)throw retryable(m.revision,expectedRevision,'SkillGuard revision mismatch');
  return m;
 });
 await request('guard/skillguard.mjs.txt',200,/text\/plain/,async res=>{
  const guardBytes=Buffer.from(await res.arrayBuffer());
  const actual=createHash('sha256').update(guardBytes).digest('hex');
  if(actual!==guardManifest.sha256)throw retryable(actual,guardManifest.sha256,'SkillGuard artifact hash mismatch');
 });
 await request('definitely-not-a-real-lumi-skill-404/',404);
 for(const e of catalog.skills){
  assert.match(e.slug,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  const page='skill/'+e.slug+'/';
  assert.equal(e.manifestUrl,canonical+page+'manifest.json');
  const content=await (await request(page,200,/text\/html/)).text();
  assert.ok(content.includes('rel="canonical" href="'+canonical+page+'"'));
 assert.ok(content.includes('property="og:image" content="'+ogUrl+'"'),page+' og:image tag');
  assert.ok(sitemap.includes('<loc>'+canonical+page+'</loc>'));
  const m=await request(page+'manifest.json',200,/application\/json/,async res=>{
   const parsed=await res.json();
   assert.equal(parsed.slug,e.slug);assert.equal(parsed.source.key,e.sourceKey);
   if(expectedRevision&&parsed.catalogRevision!==expectedRevision)throw retryable(parsed.catalogRevision,expectedRevision,'Deployment revision mismatch');
   return parsed;
  });
  if(e.source.type==='hosted'){
   const path='download/'+e.slug+'/SKILL.txt';
   assert.equal(m.artifact.url,canonical+path);
   await request(path,200,/text\/plain/,async res=>{
    const bytes=Buffer.from(await res.arrayBuffer());
    const actual='sha256:'+createHash('sha256').update(bytes).digest('hex');
    if(actual!==e.sourceKey)throw retryable(actual,e.sourceKey,path+' hash mismatch');
   });
  }else assert.equal(m.artifact,null);
 }
 const collections=Array.isArray(catalog.collections)?catalog.collections:[];
 for(const c of collections){
  assert.match(c.slug,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  const colPath='collections/'+c.slug+'/';
  const cm=await request(colPath+'manifest.json',200,/application\/json/,async res=>{
   const parsed=await res.json();
   assert.equal(parsed.schemaVersion,1,'collection manifest schemaVersion');
   assert.equal(parsed.collection,c.slug,'collection manifest slug');
   assert.equal(parsed.catalogUrl,canonical+colPath,'collection catalogUrl');
   if(expectedRevision&&parsed.catalogRevision!==expectedRevision)throw retryable(parsed.catalogRevision,expectedRevision,'Collection revision mismatch');
   return parsed;
  });
  if(Array.isArray(cm.skills)&&cm.skills.some(s=>s.includedPath)){
   const zipBytes=Buffer.from(await (await request(colPath+'skills.zip',200,/application\/zip/)).arrayBuffer());
   assert.ok(zipBytes.length>=22&&zipBytes.readUInt32LE(0)===0x04034b50,colPath+'skills.zip invalid ZIP header');
  }
 }
 return {checks:checks.length,skills:catalog.skills.length,collections:collections.length,base:root.href};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const base=process.argv[2]??canonical;
 const expectedRevision=process.argv[3]??process.env.EXPECTED_REVISION;
 if(expectedRevision&&!/^[a-f0-9]{40}$/.test(expectedRevision))throw Error('Expected a full commit SHA');
 if(!expectedRevision&&new URL(base).protocol==='https:')throw Error('Provide the expected deployed commit SHA for a production check');
 console.log(JSON.stringify(await checkDeployment(base,{expectedRevision,retries:new URL(base).protocol==='https:'?5:0}),null,2));
}
