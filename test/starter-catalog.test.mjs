import test from 'node:test';
import assert from 'node:assert/strict';
import {loadRegistry} from '../scripts/registry.mjs';
import {loadEvidence} from '../scripts/evidence.mjs';
import {loadDiscovery} from '../scripts/discovery.mjs';
import {readFileSync} from 'node:fs';
const entries=loadRegistry(),{benchmarks}=loadEvidence(entries),discovery=loadDiscovery(entries);
const starter=['api-contract-review','release-readiness','test-quality-review','seo-geo-review','research-claim-review','incident-analysis','security-change-review','accessibility-review','localization-quality-review','market-validation-plan'];
test('first-party starter skills provide concrete inputs, method, output, example and boundaries',()=>{
 for(const slug of starter){
  const e=entries.find(s=>s.slug===slug);assert.ok(e?.text,slug);
  for(const heading of ['Input','Method','Deliverable','Example','Boundaries'])assert.ok(e.text.includes('## '+heading),slug+' '+heading);
  assert.ok(discovery[slug]?.example,slug+' discovery example');
  assert.ok(benchmarks.some(b=>b.slug===slug&&b.cases.length>=3),slug+' public calibration');
 }
});
test('curated collections resolve to distinct existing skills and carry no fake evidence',()=>{
 const collections=JSON.parse(readFileSync('registry/collections.json','utf8'));
 assert.ok(collections.length>=5);
 for(const c of collections){
  assert.equal(new Set(c.skills).size,c.skills.length);
  assert.ok(c.skills.every(s=>entries.some(e=>e.slug===s)));
 }
 for(const e of entries)assert.equal(e.review,'unreviewed'); // Actual review status is derived separately.
});
