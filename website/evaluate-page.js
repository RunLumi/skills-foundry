import {makeEvaluation} from './workbench-core.js';
import {byId,downloadText,showStatus,json} from './workbench-ui.js';
const form=byId('eval-form'),status=byId('eval-status'),output=byId('eval-output');
const packet=JSON.parse(form.dataset.packet);
let draft=null;
function clear(){draft=null;output.hidden=true;showStatus(status,'');}
form.addEventListener('input',clear);
form.addEventListener('submit',event=>{
 event.preventDefault();clear();
 const field=id=>byId('eval-'+id).value;
 const trials=[...form.querySelectorAll('[data-trial]')].map(el=>({caseId:el.dataset.trial,baseline:el.querySelector('[data-baseline]').value,withSkill:el.querySelector('[data-assisted]').value,rationale:el.querySelector('[data-rationale]').value}));
 try{
  draft=makeEvaluation(packet,{id:field('id'),date:field('date'),reviewer:field('reviewer'),model:field('model'),protocol:field('protocol'),configuration:field('configuration'),limitations:field('limitations'),confirmed:byId('eval-confirm').checked,trials});
  byId('eval-record').textContent=json(draft);output.hidden=false;
  showStatus(status,'Evidence draft is ready. It is not published or independently verified.');byId('eval-record').focus();
 }catch(error){showStatus(status,error.message);}
});
byId('eval-download').addEventListener('click',()=>{if(draft)downloadText(draft.id+'.json',json(draft),'application/json');});
