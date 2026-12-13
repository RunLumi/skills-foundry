import {loadRegistry} from './registry.mjs';
const entries=loadRegistry();
console.log('Validated '+entries.length+' registry entries (structure only; no safety or effectiveness certification).');
