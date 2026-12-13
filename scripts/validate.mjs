import {loadRegistry} from './registry.mjs';
import {loadEvidence} from './evidence.mjs';
const entries=loadRegistry();
const {benchmarks,data}=loadEvidence(entries);
console.log('Validated '+entries.length+' registry entries, '+benchmarks.length+' benchmark definitions and '+(data.reviews.length+data.runs.length)+' evidence records (structure only).');
