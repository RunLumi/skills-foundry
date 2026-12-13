import {expectedFingerprint,verifyBytes} from './verify-core.js';
const input=document.getElementById('verify-file'),expected=document.getElementById('verify-expected'),result=document.getElementById('verify-result'),button=document.getElementById('verify-run');
const preset=expectedFingerprint(new URLSearchParams(location.search).get('sha'));
if(preset)expected.value=preset;
let revision=0;
function reset(){revision++;result.replaceChildren();button.disabled=false;}
input.addEventListener('change',reset);expected.addEventListener('input',reset);
button.addEventListener('click',async()=>{
 const current=++revision;result.replaceChildren();
 const file=input.files?.[0],key=expectedFingerprint(expected.value);
 if(!file||!key){result.textContent='Select a file and enter a complete SHA-256 fingerprint.';return;}
 if(file.size>65536){result.textContent='Hosted skill text is limited to 64 KiB.';return;}
 button.disabled=true;
 try{
  const value=await verifyBytes(await file.arrayBuffer(),key);
  if(current!==revision)return;
  const box=document.createElement('div');box.className='notice';
  const heading=document.createElement('strong');heading.textContent=value.matches?'Exact byte match':'Different file bytes';
  const message=document.createElement('p');message.textContent=value.matches?'This file matches the supplied SHA-256. That does not establish safety, authorship or effectiveness.':'This file differs from the supplied fingerprint. Inspect the source before using it.';
  const pre=document.createElement('pre');pre.textContent='Actual:   '+value.actual+'\nExpected: '+value.expected;
  box.append(heading,message,pre);result.append(box);
 }catch(e){if(current===revision)result.textContent=e.message;}
 finally{if(current===revision)button.disabled=false;}
});
