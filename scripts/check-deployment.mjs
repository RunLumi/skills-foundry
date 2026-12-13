import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const canonical='https://runlumi.app/skills/';
export async function checkDeployment(base=canonical,{expectedRevision,fetcher=fetch}={}){
 const root=new URL(base);
 if(root.pathname!=='/skills/'||root.search||root.hash||root.username||root.password||!(root.protocol==='https:'||(root.protocol==='http:'&&['127.0.0.1','localhost'].includes(root.hostname))))throw Error('Expected HTTPS /skills/ base or a loopback preview');
 const checks=[];
 async function request(path,status=200,type){
  const url=new URL(path,root);
  assert.equal(url.origin,root.origin,'Unexpected origin');
  const res=await fetcher(url,{redirect:'manual',signal:AbortSignal.timeout(15000)});
  assert.equal(res.status,status,path+' status');
  if(type)assert.match(res.headers.get('content-type')??'',type,path+' content type');
  checks.push(path||'/skills/');
  return res;
 }
 const exact=await fetcher(new URL('/skills',root),{redirect:'manual',signal:AbortSignal.timeout(15000)});
 if(exact.status!==200){assert.ok([301,302,307,308].includes(exact.status),'Exact path must redirect or resolve');const location=exact.headers.get('location');assert.ok(location);assert.equal(new URL(location,root).href,root.href);}
 const home=await request('',200,/text\/html/);
 assert.match(home.headers.get('content-security-policy')??'',/default-src 'none'/);
 const html=await home.text();assert.ok(html.includes('rel="canonical" href="'+canonical+'"'));assert.ok(html.includes('Lumi Skills'));
 const catalog=await (await request('catalog.json',200,/application\/json/)).json();
 assert.equal(catalog.schemaVersion,2);assert.ok(catalog.skills.length>0);
 const sitemap=await (await request('sitemap.xml',200,/xml/)).text();assert.ok(sitemap.includes('<loc>'+canonical+'</loc>'));
 await request('style.css',200,/text\/css/);
 await request('agent-guide/',200,/text\/html/);
 await request('definitely-not-a-real-lumi-skill-404/',404);
 for(const e of catalog.skills){
  assert.match(e.slug,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  const page='skill/'+e.slug+'/';
  assert.equal(e.manifestUrl,canonical+page+'manifest.json');
  const content=await (await request(page,200,/text\/html/)).text();
  assert.ok(content.includes('rel="canonical" href="'+canonical+page+'"'));
  assert.ok(sitemap.includes('<loc>'+canonical+page+'</loc>'));
  const m=await (await request(page+'manifest.json',200,/application\/json/)).json();
  assert.equal(m.slug,e.slug);assert.equal(m.source.key,e.sourceKey);
  if(expectedRevision)assert.equal(m.catalogRevision,expectedRevision,'Deployment revision mismatch');
  if(e.source.type==='hosted'){
   const path='download/'+e.slug+'/SKILL.txt';
   assert.equal(m.artifact.url,canonical+path);
   const bytes=Buffer.from(await (await request(path,200,/text\/plain/)).arrayBuffer());
   assert.equal('sha256:'+createHash('sha256').update(bytes).digest('hex'),e.sourceKey);
  }else assert.equal(m.artifact,null);
 }
 return {checks:checks.length,skills:catalog.skills.length,base:root.href};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const base=process.argv[2]??canonical;
 const expectedRevision=process.argv[3]??process.env.EXPECTED_REVISION;
 if(expectedRevision&&!/^[a-f0-9]{40}$/.test(expectedRevision))throw Error('Expected a full commit SHA');
 if(!expectedRevision&&new URL(base).protocol==='https:')throw Error('Provide the expected deployed commit SHA for a production check');
 console.log(JSON.stringify(await checkDeployment(base,{expectedRevision}),null,2));
}
