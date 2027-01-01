#!/usr/bin/env node
// Lumi SkillGuard: offline inventory and integrity checks. No skill execution.
// MIT license: https://github.com/RunLumi/skills-foundry/blob/main/LICENSE
import {constants,openSync,closeSync,fstatSync,readSync,lstatSync,readdirSync,readlinkSync,realpathSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';

export const ROOTS=Object.freeze(['.agents/skills','.claude/skills','.codex/skills','.cursor/skills','.github/skills','skills']);
export const LOCK='lumi-skills.lock.json';
const MAX_FILES=10000,MAX_DIRS=10000,MAX_FILE=8*1024*1024,MAX_TOTAL=64*1024*1024,MAX_LOCK=8*1024*1024;
const sha=/^[a-f0-9]{64}$/;
const cmp=(a,b)=>a<b?-1:a>b?1:0;
const check=(ok,msg)=>{if(!ok)throw Error(msg);};
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const UNSAFE_CONTROL=/[\x00-\x1f\x7f-\x9f\u061c\u200e\u200f\u2028-\u202e\u2066-\u2069]/;
const UNSAFE_CONTROL_GLOBAL=new RegExp(UNSAFE_CONTROL.source,'g');
const escapeControl=s=>String(s).replace(UNSAFE_CONTROL_GLOBAL,c=>{const n=c.charCodeAt(0);return n<=0xff?'\\x'+n.toString(16).padStart(2,'0'):'\\u'+n.toString(16).padStart(4,'0');});
// Intentionally reject ambiguous, nonportable paths rather than silently skip.
const safeSegment=s=>typeof s==='string'&&s.length>0&&s.length<=255&&s!=='.'&&s!=='..'&&!/[\/\\:<>|"*?]/.test(s)&&!UNSAFE_CONTROL.test(s)&&!/[. ]$/.test(s)&&! /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(s)&&s===s.normalize('NFC');
const safePath=p=>typeof p==='string'&&p.length<=1024&&p.split('/').every(safeSegment);
// The ONLY accepted symbolic-link topology is a direct, same-name alias
// from a supported agent root into the independently scanned canonical root.
// Never traverse an alias, normalize an arbitrary target, or read its contents.
const aliasRoots=new Set(['.claude/skills','.codex/skills','.cursor/skills','.github/skills']);
function aliasShape(path){
 if(!safePath(path))return null;
 const parts=path.split('/'),root=parts.slice(0,2).join('/');
 if(parts.length!==3||!aliasRoots.has(root))return null;
 const canonical='.agents/skills/'+parts[2];
 return {root,canonical,target:'../../'+canonical};
}
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
function statMaybe(p){try{return lstatSync(p);}catch(e){if(e.code==='ENOENT')return null;throw e;}}
function readRegular(path,max,expected){
 const flags=constants.O_RDONLY|(constants.O_NOFOLLOW??0)|(constants.O_NONBLOCK??0);
 const fd=openSync(path,flags);
 try{
  const before=fstatSync(fd);
  check(before.isFile()&&before.size<=max,'Not a regular file or exceeds size limit: '+path);
  if(expected)check(before.dev===expected.dev&&before.ino===expected.ino&&before.size===expected.size&&before.mtimeMs===expected.mtimeMs,'File changed while scanning: '+path);
  const bytes=Buffer.alloc(before.size+1);let read=0;
  while(read<bytes.length){const n=readSync(fd,bytes,read,bytes.length-read,null);if(!n)break;read+=n;}
  const after=fstatSync(fd);
  check(read===before.size&&after.size===before.size&&after.mtimeMs===before.mtimeMs&&after.ctimeMs===before.ctimeMs,'File changed while reading: '+path);
  return bytes.subarray(0,read);
 }finally{closeSync(fd);}
}
function rootDirectory(project,relative){
 let abs=project;
 for(const part of relative.split('/')){
  abs=join(abs,part);
  const st=statMaybe(abs);
  if(!st)return null;
  check(st.isDirectory()&&!st.isSymbolicLink(),'Skill root contains a symlink or non-directory: '+relative+'. Use an inspected project-local copy layout; do not follow untrusted links.');
 }
 return abs;
}
export function scanProject(project=process.cwd()){
 const base=realpathSync(resolve(project));
 check(lstatSync(base).isDirectory(),'Project must be a directory');
 const roots=[],files=[],aliases=[],seen=new Set();let total=0,dirs=0;
 function walk(abs,rel,depth){
  check(depth<=32&&++dirs<=MAX_DIRS,'Directory or nesting limit exceeded');
  for(const name of readdirSync(abs).sort(cmp)){
   check(safeSegment(name),'Unsafe or nonportable skill filename in '+rel);
   const path=rel+'/'+name;
   check(safePath(path),'Skill path too long or invalid: '+path);
   const folded=path.toLowerCase();
   check(!seen.has(folded),'Case-colliding skill paths: '+path);seen.add(folded);
   const full=join(abs,name),st=lstatSync(full);
   if(st.isSymbolicLink()){
    const shape=aliasShape(path);
    const message='Symlink refused: '+path+'. Only direct relative same-name aliases to .agents/skills are supported; use a reviewed copy layout otherwise.';
    check(shape,message);
    const target=readlinkSync(full);
    check(target===shape.target,message);
    check(files.length+aliases.length<MAX_FILES,'Skill inventory exceeds file or alias budget');
    aliases.push({path,target});
    continue; // Canonical bytes are scanned independently, never through this link.
   }
   if(st.isDirectory()){walk(full,path,depth+1);continue;}
   check(st.isFile(),'Nonregular skill file refused: '+path);
   check(files.length+aliases.length<MAX_FILES&&st.size<=MAX_FILE&&total+st.size<=MAX_TOTAL,'Skill inventory exceeds file or byte budget: '+path);
   const bytes=readRegular(full,Math.min(MAX_FILE,MAX_TOTAL-total),st);total+=bytes.length;
   files.push({path,bytes:bytes.length,sha256:hash(bytes)});
  }
 }
 for(const root of ROOTS){
  const abs=rootDirectory(base,root);
  if(abs){roots.push(root);walk(abs,root,0);}
 }
 files.sort((a,b)=>cmp(a.path,b.path));
 aliases.sort((a,b)=>cmp(a.path,b.path));
 return validateLock(aliases.length?{schemaVersion:2,roots,files,aliases}:{schemaVersion:1,roots,files});
}
export function validateLock(lock){
 const aliasVersion=lock?.schemaVersion===2;
 check((lock?.schemaVersion===1&&exact(lock,['schemaVersion','roots','files']))||(aliasVersion&&exact(lock,['schemaVersion','roots','files','aliases'])),'Invalid lock schema');
 check(Array.isArray(lock.roots)&&lock.roots.length<=ROOTS.length&&lock.roots.every((r,i)=>ROOTS.includes(r)&&(i===0||ROOTS.indexOf(lock.roots[i-1])<ROOTS.indexOf(r))),'Invalid or unsorted lock roots');
 check(Array.isArray(lock.files)&&lock.files.length<=MAX_FILES,'Invalid lock files');
 let last='',total=0;const seen=new Set();
 for(const f of lock.files){
  check(exact(f,['path','bytes','sha256'])&&safePath(f.path)&&lock.roots.some(r=>f.path.startsWith(r+'/')),'Invalid locked path');
  check(cmp(last,f.path)<0&&!seen.has(f.path.toLowerCase()),'Duplicate, colliding or unsorted locked path: '+f.path);last=f.path;seen.add(f.path.toLowerCase());
  check(Number.isSafeInteger(f.bytes)&&f.bytes>=0&&f.bytes<=MAX_FILE&&typeof f.sha256==='string'&&sha.test(f.sha256),'Invalid file identity: '+f.path);
  total+=f.bytes;
 }
 check(total<=MAX_TOTAL,'Lock exceeds byte budget');
 if(aliasVersion){
  check(Array.isArray(lock.aliases)&&lock.aliases.length>0&&lock.files.length+lock.aliases.length<=MAX_FILES,'Invalid alias inventory');
  const filePaths=new Set(lock.files.map(f=>f.path)),aliasPaths=new Set();
  last='';
  for(const a of lock.aliases){
   check(exact(a,['path','target']),'Invalid locked alias');
   const shape=aliasShape(a.path);
   check(shape&&a.target===shape.target&&lock.roots.includes(shape.root)&&lock.roots.includes('.agents/skills'),'Invalid canonical alias: '+a.path);
   const folded=a.path.toLowerCase();
   check(cmp(last,a.path)<0&&!seen.has(folded)&&!aliasPaths.has(folded),'Duplicate, colliding or unsorted alias: '+a.path);
   last=a.path;aliasPaths.add(folded);
   // A real, independently inventoried entrypoint is required, even for hand-edited locks.
   check(filePaths.has(shape.canonical+'/SKILL.md'),'Canonical alias has no independently inventoried SKILL.md: '+a.path);
  }
  for(const file of lock.files){
   const parts=file.path.toLowerCase().split('/');
   if(parts.length>3)check(!aliasPaths.has(parts.slice(0,3).join('/')),'Regular file overlaps alias: '+file.path);
  }
 }
 return lock;
}
export function readLock(path){
 const st=lstatSync(path);check(st.isFile()&&!st.isSymbolicLink(),'Lock must be a regular non-symlink file');
 return validateLock(JSON.parse(readRegular(path,MAX_LOCK,st).toString('utf8')));
}
export function skillPaths(lock){
 return lock.files.filter(f=>f.path.endsWith('/SKILL.md')).map(f=>f.path.slice(0,-'/SKILL.md'.length));
}
export function compareLocks(before,after){
 validateLock(before);validateLock(after);
 const old=new Map(before.files.map(f=>[f.path,f])),now=new Map(after.files.map(f=>[f.path,f]));
 const addedRoots=after.roots.filter(r=>!before.roots.includes(r)),removedRoots=before.roots.filter(r=>!after.roots.includes(r));
 const added=after.files.filter(f=>!old.has(f.path));
 const removed=before.files.filter(f=>!now.has(f.path));
 const changed=after.files.filter(f=>old.has(f.path)&&(old.get(f.path).sha256!==f.sha256||old.get(f.path).bytes!==f.bytes)).map(f=>({path:f.path,before:old.get(f.path),after:f}));
 const oldAliases=new Map((before.aliases??[]).map(a=>[a.path,a.target])),newAliases=new Map((after.aliases??[]).map(a=>[a.path,a.target]));
 const addedAliases=(after.aliases??[]).filter(a=>!oldAliases.has(a.path));
 const removedAliases=(before.aliases??[]).filter(a=>!newAliases.has(a.path));
 const changedAliases=(after.aliases??[]).filter(a=>oldAliases.has(a.path)&&oldAliases.get(a.path)!==a.target).map(a=>({path:a.path,before:oldAliases.get(a.path),after:a.target}));
 return {matches:!addedRoots.length&&!removedRoots.length&&!added.length&&!removed.length&&!changed.length&&!addedAliases.length&&!removedAliases.length&&!changedAliases.length,addedRoots,removedRoots,added,removed,changed,addedAliases,removedAliases,changedAliases};
}
export function diffProjects(beforeProject,afterProject){
 const before=scanProject(beforeProject),after=scanProject(afterProject);
 const beforeSkills=skillPaths(before).length,afterSkills=skillPaths(after).length;
 check(beforeSkills+afterSkills>0,'No SKILL.md found in either supported inventory. No skill change verdict.');
 return {schemaVersion:1,beforeSkills,afterSkills,beforeAliases:(before.aliases??[]).length,afterAliases:(after.aliases??[]).length,...compareLocks(before,after)};
}
// Markdown reports contain only fixed labels, counts and inventoried paths.
// Paths are kept inside fenced code blocks, never emitted as Markdown links,
// headings, HTML, mentions or workflow commands. All paths come from a validated
// inventory; no instruction bodies or reference contents are included.
export function renderDiffMarkdown(result,{maxEntries=100}={}){
 check(Number.isSafeInteger(maxEntries)&&maxEntries>=0&&maxEntries<=1000,'Invalid report entry limit');
 const rows=[
  ...result.added.map(x=>({kind:'+',path:x.path,type:'file'})),
  ...result.removed.map(x=>({kind:'-',path:x.path,type:'file'})),
  ...result.changed.map(x=>({kind:'~',path:x.path,type:'file'}))
 ];
 const entrypoints=rows.filter(x=>x.path.endsWith('/SKILL.md'));
 const other=rows.filter(x=>!x.path.endsWith('/SKILL.md'));
 const aliases=[
  ...result.addedAliases.map(x=>'+ '+x.path+' -> '+x.target),
  ...result.removedAliases.map(x=>'- '+x.path+' -> '+x.target),
  ...result.changedAliases.map(x=>'~ '+x.path+' ('+x.before+' -> '+x.after+')')
 ];
 const roots=[...result.addedRoots.map(x=>'+ '+x),...result.removedRoots.map(x=>'- '+x)];
 const sections=[
  ['Skill entrypoints',entrypoints.map(x=>x.kind+' '+x.path)],
  ['Other inventoried files',other.map(x=>x.kind+' '+x.path)],
  ['Canonical aliases',aliases],['Skill roots',roots]
 ];
 const rawFence=sections.flatMap(([,items])=>items).reduce((max,s)=>{const matches=String(s).match(/`+/g);return matches?Math.max(max,...matches.map(m=>m.length)):max;},2);
 const fence='`'.repeat(rawFence+1);
 const total=sections.reduce((n,s)=>n+s[1].length,0);
 const lines=['## SkillGuard review','',
  result.matches?'**No inventoried byte or path drift.**':'**Skill changes need review.**','',
  '| Inventory | Base | Candidate |','|---|---:|---:|',
  '| Physical skill folders | '+result.beforeSkills+' | '+result.afterSkills+' |',
  '| Canonical aliases | '+result.beforeAliases+' | '+result.afterAliases+' |','',
  '| Change | Count |','|---|---:|',
  ...sections.map(([title,items])=>'| '+title+' | '+items.length+' |'),''];
 if(!result.matches){
  lines.push('Review changed instructions and supporting files using the normal source diff. Intentional changes are not necessarily defects.','');
  let remaining=maxEntries,shown=0;
  const populated=sections.filter(([,items])=>items.length);
  for(const [index,[title,items]] of populated.entries()){
   if(!remaining)break;
   // Reserve a path for each later category, retaining priority for tiny limits.
   const later=populated.length-index-1;
   const selected=items.slice(0,Math.max(1,remaining-later)).map(escapeControl);
   remaining-=selected.length;shown+=selected.length;
   lines.push('### '+title,'',fence+'text',...selected,fence,'');
  }
  if(shown<total)lines.push('Report limited to '+shown+' of '+total+' inventory changes. Run the same comparison with --json for the complete result.','');
 }
 lines.push('Scope: supported project-local skill roots only. This is an inventory comparison, not a security audit, actual agent activation test or permission verdict.','');
 return lines.join('\n');
}

function printDiff(result){
 if(result.matches){console.log('SkillGuard: no byte or path drift. This is not a security verdict.');return;}
 for(const r of result.addedRoots)console.log('+ root '+r);
 for(const r of result.removedRoots)console.log('- root '+r);
 for(const a of result.addedAliases)console.log('+ alias '+a.path+' -> '+a.target);
 for(const a of result.removedAliases)console.log('- alias '+a.path+' -> '+a.target);
 for(const a of result.changedAliases)console.log('~ alias '+a.path+' ('+a.before+' -> '+a.after+')');
 for(const f of result.added)console.log('+ '+f.path);
 for(const f of result.removed)console.log('- '+f.path);
 for(const f of result.changed)console.log('~ '+f.path+' ('+f.before.sha256.slice(0,12)+' → '+f.after.sha256.slice(0,12)+')');
 console.log('SkillGuard: drift detected. Review the changes; do not automatically refresh the trusted baseline.');
}
function requireSkills(lock){check(skillPaths(lock).length>0,'No SKILL.md found in supported project roots. Refusing to certify an empty inventory.');}
const json=v=>JSON.stringify(v,null,2)+'\n';
function help(){console.log('Lumi SkillGuard | offline skill inventory\n\nUsage: node skillguard.mjs <scan|init|snapshot|check|diff> [--project DIR] [--baseline FILE] [--against DIR] [--json|--markdown]\n\nscan       List skill folders and file hashes; no writes.\ninit       Create '+LOCK+' in the project; refuses overwrite.\nsnapshot   Print a candidate lock to stdout; review before replacing baseline.\ncheck      Compare all supported roots with the reviewed lock; exit 1 for drift.\ndiff       Compare two stable project checkouts directly; no lockfile required.\n\n--against DIR is required for diff (trusted base checkout).\n--baseline FILE is for check only (default: project/'+LOCK+').\n--json is for scan/check/diff. --markdown is for diff only (bounded review report). Exit 2 for errors, incomplete scans or no relevant skills.\nOnly direct relative same-name aliases to an independently scanned .agents/skills folder are accepted. Other symlinks are refused.\nNo networking, installation, execution, or safety certification.');}
function parse(argv){
 if(!argv.length||argv[0]==='--help'||argv[0]==='-h')return {command:'help'};
 const [command,...args]=argv;
 check(['scan','init','snapshot','check','diff'].includes(command),'Unknown command: '+command);
 let project=process.cwd(),baseline,against,asJson=false,asMarkdown=false;const seen=new Set();
 for(let i=0;i<args.length;i++){
  const option=args[i];check(!seen.has(option),'Duplicate option: '+option);seen.add(option);
  if(option==='--json'){asJson=true;continue;}
  if(option==='--markdown'){asMarkdown=true;continue;}
  check(['--project','--baseline','--against'].includes(option)&&i+1<args.length&&!args[i+1].startsWith('--')&&args[i+1].length>0,'Unknown option or missing value: '+option);
  const v=args[++i];if(option==='--project')project=v;else if(option==='--baseline')baseline=v;else against=v;
 }
 check(!baseline||command==='check','--baseline is only valid for check');
 check(!asJson||['scan','check','diff'].includes(command),'--json is only valid for scan/check/diff');
 check(command==='diff'?!!against:!against,'--against is required for diff and not valid elsewhere');
 check(!asMarkdown||command==='diff','--markdown is only valid for diff');
 check(!(asJson&&asMarkdown),'Choose --json or --markdown, not both');
 return {command,project:realpathSync(resolve(project)),baseline,against,asJson,asMarkdown};
}
export function main(argv=process.argv.slice(2)){
 const opts=parse(argv);if(opts.command==='help'){help();return 0;}
 if(opts.command==='diff'){
  const result=diffProjects(opts.against,opts.project);
  if(opts.asJson)process.stdout.write(json(result));
  else if(opts.asMarkdown)process.stdout.write(renderDiffMarkdown(result));
  else {console.log('SkillGuard: '+result.beforeSkills+' → '+result.afterSkills+' physical skill folders (base → candidate); '+result.beforeAliases+' → '+result.afterAliases+' aliases.');printDiff(result);}
  return result.matches?0:1;
 }
 const current=scanProject(opts.project),skills=skillPaths(current);
 if(opts.command==='scan'){
  if(opts.asJson)process.stdout.write(json({skills,inventory:current}));
  else {console.log(skills.length+' physical skill folders; '+(current.aliases??[]).length+' canonical aliases; '+current.files.length+' files; '+current.roots.length+' roots.');for(const s of skills)console.log(s);for(const a of current.aliases??[])console.log(a.path+' -> '+a.target);if(!skills.length)console.log('No SKILL.md found in supported project roots.');}
  return 0;
 }
 if(opts.command==='init'||opts.command==='snapshot'){
  requireSkills(current);
  if(opts.command==='snapshot')process.stdout.write(json(current));
  else {writeFileSync(join(opts.project,LOCK),json(current),{flag:'wx',mode:0o644});console.log('Created '+LOCK+' for '+skills.length+' skill folders. Review source and lock before committing.');}
  return 0;
 }
 const baseline=readLock(opts.baseline?resolve(opts.baseline):join(opts.project,LOCK));
 requireSkills(baseline);
 const result=compareLocks(baseline,current);
 if(opts.asJson)process.stdout.write(json(result));
 else printDiff(result);
 return result.matches?0:1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(realpathSync(resolve(process.argv[1]))).href){
 try{process.exitCode=main();}catch(e){console.error('SkillGuard: '+e.message);process.exitCode=2;}
}
