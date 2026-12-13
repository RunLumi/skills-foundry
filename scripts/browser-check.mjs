// Opt-in development/CI browser tests. No skill execution or external requests.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {spawn,execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {checkDeployment} from './check-deployment.mjs';
const origin='http://127.0.0.1:4173',base=origin+'/skills/';
execFileSync(process.execPath,['scripts/build.mjs'],{stdio:'inherit'});
const server=spawn(process.execPath,['scripts/preview.mjs'],{stdio:'inherit'});
let browser;
try{
 let ready=false;
 for(let i=0;i<60;i++){try{if((await fetch(base)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,200));}
 assert.ok(ready,'Preview server failed to start');
 const deployment=await checkDeployment(base);
 assert.ok(deployment.checks>10);
 browser=await chromium.launch();
 const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});
 const errors=[],external=[];
 await context.route('**/*',route=>{
  const url=route.request().url();
  if(url.startsWith(origin+'/')||url.startsWith('blob:'))return route.continue();
  external.push(url);return route.abort();
 });
 const page=await context.newPage();
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text());});
 const goto=async path=>{const res=await page.goto(base+path);assert.equal(res.status(),200);assert.ok((await res.headerValue('content-security-policy'))?.includes("default-src 'none'"));};
 const visible=async selector=>{await page.locator(selector).waitFor({state:'visible'});};
 const catalog=JSON.parse(readFileSync('dist/catalog.json','utf8')),skills=catalog.skills;
 const first=skills.find(e=>e.source.type==='hosted'),second=skills.find(e=>e.slug!==first.slug);
 await goto('');
 await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').getAttribute('class'),'skip');
 await page.keyboard.press('Enter');assert.equal(await page.locator(':focus').getAttribute('id'),'content');
 await page.keyboard.press('/');assert.equal(await page.locator(':focus').getAttribute('id'),'search');
 await page.locator('#search').fill('swagger');assert.equal(await page.locator('#catalog-grid [data-card]:visible').first().getAttribute('data-slug'),'api-contract-review');
 await page.locator('#search').fill('unlikely-unique-no-match-123');await visible('#empty');assert.match(await page.locator('#count').textContent(),/^0 skills/);
 await page.locator('#reset').click();assert.equal(await page.locator('#search').inputValue(),'');
 await page.locator('#search').fill(first.name);assert.ok(await page.locator('[data-card]:visible').count()>=1);
 await page.locator('#evidence-filter').selectOption('unreviewed');assert.ok(await page.locator('#count').textContent());
 await page.locator('#reset').click();assert.equal(await page.locator('#evidence-filter').inputValue(),'');
 await goto('compare/?a='+first.slug+'&b='+second.slug);await visible('#compare-output table');assert.ok((await page.locator('#compare-output').textContent()).includes(first.name));
 await page.locator('#compare-right').selectOption(first.slug);assert.match(await page.locator('#compare-status').textContent(),/different/);
 await goto('verify/?sha='+first.sourceKey);
 await page.locator('#verify-file').setInputFiles({name:'SKILL.md',mimeType:'text/plain',buffer:readFileSync('skills/'+first.slug+'/SKILL.md')});
 await page.locator('#verify-run').click();await visible('#verify-result .notice');assert.match(await page.locator('#verify-result').textContent(),/Exact byte match/);
 await page.locator('#verify-file').setInputFiles({name:'SKILL.md',mimeType:'text/plain',buffer:Buffer.from('different')});await page.locator('#verify-run').click();await visible('#verify-result .notice');assert.match(await page.locator('#verify-result').textContent(),/Different file bytes/);
 await goto('lint/');await page.locator('#lint-example').click();await page.locator('#lint-run').click();await visible('#lint-result .notice');assert.match(await page.locator('#lint-result').textContent(),/Format checks passed/);
 await goto('create/');for(const [id,value] of Object.entries({slug:'browser-test',name:'Browser Test',author:'Example',description:'Review a supplied task.',body:'Report evidence and limitations.'}))await page.locator('#create-'+id).fill(value);
 await page.locator('#create-category').selectOption('engineering');await page.locator('#create-license').check();await page.locator('#create-form button[type=submit]').click();await visible('#create-output');assert.match(await page.locator('#create-path').textContent(),/skills\/browser-test\/SKILL.md/);
 const downloadPromise=page.waitForEvent('download');await page.locator('#create-download-md').click();const draft=await downloadPromise;assert.equal(draft.suggestedFilename(),'SKILL.md');
 const suite=JSON.parse(readFileSync('dist/benchmarks.json','utf8')).benchmarks[0];
 await goto('benchmarks/'+suite.id+'/evaluate/');
 for(const [id,value] of Object.entries({id:'browser-example',date:'2026-12-14',reviewer:'Test only',model:'Test fixture',protocol:'Matched example',configuration:'No tools',limitations:'Synthetic UI test only'}))await page.locator('#eval-'+id).fill(value);
 for(const trial of await page.locator('[data-trial]').all()){
  await trial.locator('[data-baseline]').selectOption('fail');await trial.locator('[data-assisted]').selectOption('pass');await trial.locator('[data-rationale]').fill('Synthetic browser test only.');
 }
 await page.locator('#eval-confirm').check();await page.locator('#eval-form button[type=submit]').click();await visible('#eval-output');
 const record=JSON.parse(await page.locator('#eval-record').textContent());assert.equal(record.benchmarkKey,suite.benchmarkKey);assert.equal(record.trials.length,suite.cases.length);
 const collection=catalog.collections.find(c=>c.skills.some(slug=>skills.some(e=>e.slug===slug&&e.source.type==='hosted')));
 await goto('collections/'+collection.slug+'/');const packDownload=page.waitForEvent('download');await page.getByRole('link',{name:'Download skill pack (.zip)'}).click();assert.equal((await packDownload).suggestedFilename(),'skills.zip');
 for(const width of [320,390,1280]){
  await page.setViewportSize({width,height:844});
  for(const path of ['', 'skill/'+first.slug+'/', 'compare/?a='+first.slug+'&b='+second.slug, 'create/', 'verify/', 'benchmarks/'+suite.id+'/evaluate/']){
   await goto(path);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow: '+path+' at '+width);
  }
 }
 assert.deepEqual(external,[],'Unexpected external network calls');assert.deepEqual(errors,[],'Browser errors');
 console.log('Browser smoke passed: search, compare, verify, lint, create, evaluation, download, mobile/desktop layout and no external requests.');
}finally{if(browser)await browser.close();server.kill();}
