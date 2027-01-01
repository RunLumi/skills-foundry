import test from 'node:test';
import assert from 'node:assert/strict';
import {loadRegistry,validateRegistry} from '../scripts/registry.mjs';
import {loadDiscovery,validateDiscovery,manifestFor} from '../scripts/discovery.mjs';
import {loadEvidence,evidenceFor} from '../scripts/evidence.mjs';
import {normalize,searchScore,matchesEvidence} from '../website/search-core.js';
const entries=loadRegistry(),discovery=loadDiscovery(entries);
const {benchmarks,data}=loadEvidence(entries);
const items=entries.map(e=>({name:e.name,slug:e.slug,description:e.description,aliases:(discovery[e.slug]?.aliases??[]).join(' '),other:e.category}));
test('search handles real task language and ranks exact matches higher',()=>{
 for(const [q,slug] of [['swagger','api-contract-review'],['production readiness','release-readiness'],['mutation testing','test-quality-review'],['technical SEO','seo-geo-review'],['fact check','research-claim-review'],['incident postmortem','incident-analysis'],['security code review','security-change-review'],['a11y','accessibility-review'],['i18n QA','localization-quality-review'],['customer discovery','market-validation-plan']]){
  const matches=items.map(i=>({...i,score:searchScore(q,i)})).filter(i=>i.score!==null).sort((a,b)=>b.score-a.score);
  assert.equal(matches[0]?.slug,slug);
 }
 assert.equal(searchScore('unlikely-unique-no-match-123',items[0]),null);
 assert.equal(normalize('CAFÉ / Test-quality'),'cafe test quality');
 assert.ok(searchScore('API Contract Review',items[0])>searchScore('API',items[0]));
});
test('evidence filters never confuse review with measured evaluation',()=>{
 assert.equal(matchesEvidence('evaluated',{status:'review-recorded',runs:0}),false);
 assert.equal(matchesEvidence('reviewed',{status:'concerns-recorded',runs:0}),true);
 assert.equal(matchesEvidence('concerns',{status:'review-recorded',runs:1}),false);
 assert.equal(matchesEvidence('unreviewed',{status:'unreviewed',runs:0}),true);
});
test('editorial aliases are bounded and can never add phantom catalog entries',()=>{
 assert.throws(()=>validateDiscovery({ghost:{aliases:[],example:'Example'}},entries));
 assert.throws(()=>validateDiscovery({[entries[0].slug]:{aliases:['A','a'],example:'Example'}},entries));
 assert.throws(()=>validateDiscovery({[entries[0].slug]:{aliases:['api\u2028diff'],example:'Example'}},entries));
 assert.throws(()=>validateDiscovery({[entries[0].slug]:{aliases:['ok'],example:'Line1\u2029Line2'}},entries));
 assert.throws(()=>validateDiscovery({[entries[0].slug]:['a','b']},entries));
 assert.throws(()=>validateDiscovery({[entries[0].slug]:{aliases:['ok'],extra:'x'}},entries));
});
test('manifests distinguish exact hosted artifacts and external references',()=>{
 const e=entries[0],entry={...e,discovery:discovery[e.slug],evidence:evidenceFor(e,benchmarks,data)};
 const m=manifestFor(entry,benchmarks,'main','https://runlumi.app/skills/');
 assert.equal(m.artifact.sha256,e.sourceKey.slice(7));
 assert.equal(m.source.key,e.sourceKey);
 assert.equal(m.evidence.runs.length,entry.evidence.runs.length);
 const ext=manifestFor({...entry,source:{type:'external',repository:'owner/repo',revision:'a'.repeat(40),path:'.'},sourceKey:'external'},benchmarks,'main','https://runlumi.app/skills/');
 assert.equal(ext.artifact,null);
});
test('hosted contributions cannot claim incompatible licenses for MIT packs',()=>{
 const e=entries[0];
 const {sourceUrl,sourceKey,text,...entry}=e;
 assert.throws(()=>validateRegistry([{...entry,license:'Proprietary'}]));
});
