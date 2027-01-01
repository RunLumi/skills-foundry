import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync,cpSync,existsSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {diffProjects,renderDiffMarkdown,LOCK} from '../tools/skillguard.mjs';
const source=fileURLToPath(new URL('../tools/skillguard.mjs',import.meta.url));
const example=fileURLToPath(new URL('../examples/github-actions/skill-review.yml',import.meta.url));
const catalog=fileURLToPath(new URL('../skills/',import.meta.url));
function fixture(t){
 const root=mkdtempSync(join(tmpdir(),'lumi-report-'));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const base=join(root,'trusted-base'),candidate=join(root,'candidate'),temp=join(root,'runner-temp');
 for(const d of [base,candidate,temp])mkdirSync(d);
 const write=(d,p,s)=>{const full=join(d,p);mkdirSync(dirname(full),{recursive:true});writeFileSync(full,s);};
 const run=(...args)=>spawnSync(process.execPath,[source,'diff','--against',base,'--project',candidate,...args],{encoding:'utf8'});
 return {root,base,candidate,temp,write,run};
}
test('Markdown summary separates entrypoints from other files, aliases and roots without instruction text',t=>{
 const w=fixture(t);
 for(const d of [w.base,w.candidate])w.write(d,'skills/sample/SKILL.md','same instruction');
 w.write(w.candidate,'skills/sample/SKILL.md','synthetic private-looking instruction text');
 w.write(w.candidate,'skills/sample/references/guide.md','never print this reference body');
 w.write(w.base,'skills/sample/old.md','old');
 const r=w.run('--markdown');assert.equal(r.status,1,r.stderr);
 assert.match(r.stdout,/\| Skill entrypoints \| 1 \|/);assert.match(r.stdout,/\| Other inventoried files \| 2 \|/);
 assert.match(r.stdout,/~ skills\/sample\/SKILL.md/);assert.match(r.stdout,/\+ skills\/sample\/references\/guide.md/);
 assert.ok(!r.stdout.includes('synthetic private-looking'));assert.ok(!r.stdout.includes('never print this'));
 assert.equal(r.stdout,renderDiffMarkdown(diffProjects(w.base,w.candidate)));
 assert.equal(w.run('--markdown','--json').status,2);
 assert.equal(spawnSync(process.execPath,[source,'scan','--project',w.base,'--markdown']).status,2);
 assert.equal(existsSync(join(w.candidate,LOCK)),false);
});
test('bounded output, stable ordering and explicit empty or unavailable outcomes',t=>{
 const w=fixture(t);assert.equal(w.run('--markdown').status,2);
 for(const d of [w.base,w.candidate])w.write(d,'skills/sample/SKILL.md','same');
 const unchanged=w.run('--markdown');assert.equal(unchanged.status,0);assert.match(unchanged.stdout,/No inventoried byte or path drift/);
 for(let i=0;i<105;i++)w.write(w.candidate,'skills/sample/refs/f'+String(i).padStart(3,'0')+'.md','x');
 const diff=diffProjects(w.base,w.candidate);
 const report=renderDiffMarkdown(diff);
 assert.match(report,/Report limited to 100 of 105 inventory changes/);
 assert.ok(report.includes('f099.md'));assert.ok(!report.includes('f100.md'));
 assert.equal(renderDiffMarkdown(diff,{maxEntries:0}).includes('f000.md'),false);
 assert.throws(()=>renderDiffMarkdown(diff,{maxEntries:1001}));
 assert.equal(JSON.parse(w.run('--json').stdout).added.length,105);
});
test('large file changes leave room for alias and root paths within the report limit',t=>{
 const w=fixture(t);
 w.write(w.candidate,'skills/sample/SKILL.md','new');
 const diff=diffProjects(w.base,w.candidate);
 // Exercise the renderer on hosts without symlink privileges.
 diff.added.push(...Array.from({length:105},(_,i)=>({path:'skills/sample/ref'+i+'.md'})));
 diff.removedAliases.push({path:'.claude/skills/old',target:'../../.agents/skills/old'});
 const report=renderDiffMarkdown(diff);
 assert.match(report,/Report limited to 100 of 108 inventory changes/);
 assert.ok(report.includes('+ skills/sample/ref96.md'));
 assert.ok(!report.includes('+ skills/sample/ref97.md'));
 assert.ok(report.includes('- .claude/skills/old -> ../../.agents/skills/old'));
 assert.ok(report.includes('\n+ skills\n'));
 const tiny=renderDiffMarkdown(diff,{maxEntries:1});
 assert.ok(tiny.includes('+ skills/sample/SKILL.md'));
 assert.match(tiny,/Report limited to 1 of 108/);
 assert.equal(tiny.split('### ').length,2);
});
test('filename text remains in a fenced block, not executable Markdown or workflow commands',{skip:process.platform==='win32'},t=>{
 const w=fixture(t);
 for(const d of [w.base,w.candidate])w.write(d,'skills/sample/SKILL.md','same');
 const name='[review](@someone)-'+String.fromCharCode(96).repeat(3)+'.md';
 w.write(w.candidate,'skills/sample/'+name,'ignored');
 const output=w.run('--markdown').stdout;
 const lines=output.split('\n');
 const fences=lines.map((line,i)=>({line,i})).filter(x=>/^`{3,}(?:text)?$/.test(x.line));
 assert.equal(fences.length,2);
 assert.ok(fences[0].line.length>='````text'.length);
 assert.equal(fences[1].line,'`'.repeat(fences[0].line.length-'text'.length));
 const pathIndex=lines.findIndex(l=>l.includes(name));
 assert.ok(pathIndex>fences[0].i&&pathIndex<fences[1].i);
 assert.ok(lines[pathIndex].startsWith('+ skills/sample/'));
});
test('renderDiffMarkdown chooses a longer fence and escapes control characters when filenames contain backticks or newlines',()=>{
 const injected='skills/a/```text\n[injected](https://evil.test)\n\x9b31m\u2028\u2029\u202egnp.dm\u2066\u061c\u200f```.md';
 const report=renderDiffMarkdown({
  beforeSkills:1,afterSkills:1,beforeAliases:0,afterAliases:0,matches:false,
  addedRoots:[],removedRoots:[],
  added:[{path:injected,bytes:1,sha256:'a'.repeat(64)}],
  removed:[],changed:[],addedAliases:[],removedAliases:[],changedAliases:[]
 });
 const lines=report.split('\n');
 assert.ok(lines.includes('````text'));
 assert.ok(lines.includes('````'));
 assert.ok(!lines.some(l=>l==='[injected](https://evil.test)'));
 assert.ok(lines.some(l=>l.includes('\\x0a[injected](https://evil.test)\\x0a\\x9b31m\\u2028\\u2029\\u202egnp.dm\\u2066\\u061c\\u200f')));
 assert.ok(!/[\x9b\u061c\u200f\u2028\u2029\u202e\u2066]/.test(report));
});
test('CLI rejects empty --project, --against, and --baseline values instead of scanning cwd',t=>{
 const w=fixture(t);
 for(const args of [
  ['scan','--project',''],
  ['diff','--against','','--project',w.candidate],
  ['diff','--against',w.base,'--project',''],
  ['check','--project',w.base,'--baseline','']
 ]){
  const r=spawnSync(process.execPath,[source,...args],{encoding:'utf8'});
  assert.equal(r.status,2,JSON.stringify(args));
  assert.match(r.stderr,/Unknown option or missing value/);
 }
});
test('actual starter workflow shell step runs with reviewed checker, real catalog and all status branches',{skip:process.platform==='win32'},t=>{
 const w=fixture(t);
 for(const d of [w.base,w.candidate])cpSync(catalog,join(d,'skills'),{recursive:true,errorOnExist:true});
 w.write(w.base,'tools/skillguard.mjs',readFileSync(source));
 w.write(w.candidate,'tools/skillguard.mjs','throw Error("Candidate checker must never execute");');
 const yaml=readFileSync(example,'utf8');
 const block=yaml.split('        run: |\n')[1];
 assert.ok(block,'Expected shell step in example workflow');
 const command=block.split('\n').filter(l=>l.startsWith('          ')).map(l=>l.slice(10)).join('\n');
 assert.match(command,/node trusted-base\/tools\/skillguard.mjs/);
 const summary=join(w.temp,'summary.md');
 function execute(){
  writeFileSync(summary,'');
  const r=spawnSync('bash',['-c',command],{cwd:w.root,encoding:'utf8',env:{...process.env,RUNNER_TEMP:w.temp,GITHUB_STEP_SUMMARY:summary}});
  if(r.error)throw r.error;
  return {...r,summary:readFileSync(summary,'utf8')};
 }
 const first=execute();assert.equal(first.status,0,first.stderr);assert.match(first.summary,/No inventoried byte or path drift/);
 const added='skills/api-contract-review/references/synthetic-test.md';
 w.write(w.candidate,added,'synthetic reference, never execute');
 const drift=execute();assert.equal(drift.status,0,drift.stderr);assert.match(drift.summary,/Skill changes need review/);assert.ok(drift.summary.includes(added));assert.match(drift.stdout,/::warning::/);
 rmSync(join(w.candidate,added));
 const restored=execute();assert.equal(restored.status,0);assert.match(restored.summary,/No inventoried byte or path drift/);
 // A symlink outside the supported canonical alias topology is an incomplete scan.
 symlinkSync('/outside-untrusted',join(w.candidate,'skills','unsupported'));
 const failure=execute();assert.equal(failure.status,2);assert.match(failure.summary,/Comparison unavailable/);assert.ok(!failure.summary.includes('No inventoried byte or path drift'));
});
