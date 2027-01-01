import { readFileSync, readdirSync, lstatSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { lintSkill } from '../website/skill-lint.js';
import {categories,LINE_CONTROL} from '../website/workbench-core.js';
export {categories};

export const BASE = '/skills/';
export const ORIGIN = 'https://runlumi.app';
export const REPO = 'https://github.com/RunLumi/skills-foundry';

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const revisionPattern = /^[a-f0-9]{40}$/;
const repoPattern = /^[A-Za-z0-9][A-Za-z0-9-]{0,38}\/[A-Za-z0-9_.-]+$/;
const pathPattern = /^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/;
const exactKeys=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const clean = (v, max) => typeof v === 'string' && v.trim() === v && v.length > 0 && v.length <= max && !LINE_CONTROL.test(v);
export function escapeHtml(v) {
  return String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
export function validateRegistry(entries) {
  if (!Array.isArray(entries)) throw Error('registry must be an array');
  const seen = new Set();
  for (const e of entries) {
    if (!exactKeys(e,['slug','name','description','category','author','license','permissions','source','review'])) throw Error('invalid entry or unknown metadata fields');
    if (!clean(e.slug,64) || !slugPattern.test(e.slug) || seen.has(e.slug)) throw Error('invalid or duplicate slug: '+e.slug);
    seen.add(e.slug);
    for (const [k,max] of [['name',100],['description',500],['author',100],['license',100]]) if (!clean(e[k],max)) throw Error(e.slug+': invalid '+k);
    if (!categories.includes(e.category)) throw Error(e.slug+': invalid category');
    if (!Array.isArray(e.permissions) || e.permissions.length > 20 || e.permissions.some(v=>!clean(v,150))) throw Error(e.slug+': invalid permissions');
    if (e.review !== 'unreviewed') throw Error(e.slug+': unsupported review claim');
    const s=e.source;
    if (!s || !['hosted','external'].includes(s.type)) throw Error(e.slug+': invalid source');
    if (!exactKeys(s,s.type==='hosted'?['type']:['type','repository','revision','path'])) throw Error(e.slug+': unknown source fields');
    if(s.type==='hosted'&&e.license!=='MIT')throw Error(e.slug+': hosted skills must use the repository MIT license');
    if (s.type==='external') {
      if (typeof s.repository !== 'string' || !repoPattern.test(s.repository) || s.repository.split('/').some(x=>x==='.'||x==='..')) throw Error(e.slug+': invalid repository');
      if (typeof s.revision !== 'string' || !revisionPattern.test(s.revision)) throw Error(e.slug+': invalid revision');
      if (typeof s.path !== 'string' || !(s.path==='.' || (pathPattern.test(s.path) && !s.path.split('/').some(x=>x==='.'||x==='..')))) throw Error(e.slug+': invalid source path');
    }
  }
  return entries;
}
export function validateSkill(text,slug) {
  const result=lintSkill(text,slug);
  if(result.errors.length) throw Error(slug+': '+result.errors.join(' '));
  return result.normalized;
}
export function sourceUrl(e,revision=process.env.GITHUB_SHA) {
  if (e.source.type==='external') {
    const s=e.source;
    const path=s.path==='.'?'':s.path+'/';
    return 'https://github.com/'+s.repository+'/blob/'+s.revision+'/'+path+'SKILL.md';
  }
  return REPO+'/blob/'+(revisionPattern.test(revision??'')?revision:'main')+'/skills/'+e.slug+'/SKILL.md';
}
export function loadRegistry(root=process.cwd()) {
  const entries=validateRegistry(JSON.parse(readFileSync(join(root,'registry/skills.json'),'utf8')));
  if (!lstatSync(join(root,'skills')).isDirectory() || lstatSync(join(root,'skills')).isSymbolicLink()) throw Error('skills must be a real directory');
  const hosted = new Set(entries.filter(e=>e.source.type==='hosted').map(e=>e.slug));
  for (const d of readdirSync(join(root,'skills'),{withFileTypes:true})) {
    if (!d.isDirectory() || d.isSymbolicLink() || !hosted.has(d.name)) throw Error('unexpected skill directory: '+d.name);
  }
  return entries.map(e=>{
    if(e.source.type==='external') return {...e,sourceUrl:sourceUrl(e),sourceKey:sourceUrl(e),text:null};
    const dir=join(root,'skills',e.slug);
    if (!lstatSync(dir).isDirectory() || lstatSync(dir).isSymbolicLink()) throw Error(e.slug+': invalid skill directory');
    const paths=readdirSync(dir,{withFileTypes:true});
    if(paths.length!==1 || paths[0].name!=='SKILL.md' || !paths[0].isFile() || paths[0].isSymbolicLink()) throw Error(e.slug+': only a regular SKILL.md is allowed');
    const raw=readFileSync(join(dir,'SKILL.md'));
    const text=validateSkill(new TextDecoder('utf-8',{fatal:true}).decode(raw),e.slug);
    if(lintSkill(text,e.slug).description!==e.description) throw Error(e.slug+': registry description must match SKILL.md');
    return {...e,sourceUrl:sourceUrl(e),sourceKey:'sha256:'+createHash('sha256').update(raw).digest('hex'),text};
  });
}
