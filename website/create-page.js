import {makeSubmission} from './workbench-core.js';
import {byId,downloadText,showStatus,json} from './workbench-ui.js';
const form=byId('create-form'),output=byId('create-output'),status=byId('create-status');
let draft=null;
function clear(){draft=null;output.hidden=true;showStatus(status,'');}
form.addEventListener('input',clear);
form.addEventListener('submit',event=>{
 event.preventDefault();clear();
 const field=id=>byId('create-'+id).value;
 try{
  draft=makeSubmission({slug:field('slug'),name:field('name'),description:field('description'),author:field('author'),category:field('category'),body:field('body'),permissions:field('permissions'),licenseAccepted:byId('create-license').checked});
  byId('create-path').textContent=draft.path;
  byId('create-markdown').textContent=draft.markdown;
  byId('create-entry').textContent=json(draft.entry);
  output.hidden=false;showStatus(status,'Draft is ready. Review both files before submitting a pull request.');byId('create-path').focus();
 }catch(error){showStatus(status,error.message);}
});
byId('create-download-md').addEventListener('click',()=>{if(draft)downloadText('SKILL.md',draft.markdown);});
byId('create-download-json').addEventListener('click',()=>{if(draft)downloadText(draft.entry.slug+'.registry.json',json(draft.entry),'application/json');});
byId('create-example').addEventListener('click',()=>{
 if(byId('create-body').value.trim()&&!window.confirm('Replace the existing instruction text with an example outline?'))return;
 byId('create-body').value='# Task\n\nDescribe the concrete input, outcome and audience.\n\n## Workflow\n\nDescribe the smallest reliable sequence or decision criteria.\n\n## Output\n\nDefine the expected result and how to verify it.\n\n## Boundaries\n\nState permissions, limitations, and when to stop or ask for help.';
 clear();byId('create-body').focus();
});
