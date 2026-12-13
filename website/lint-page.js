import {lintSkill} from './skill-lint.js';
const input=document.querySelector('#skill-input'),result=document.querySelector('#lint-result');
document.querySelector('#lint-run').addEventListener('click',()=>{
 const r=lintSkill(input.value);result.replaceChildren();
 const box=document.createElement('div');box.className='notice';
 const title=document.createElement('strong');title.textContent=r.errors.length?'Format issues found':'Format checks passed';box.append(title);
 const ul=document.createElement('ul');
 for(const e of r.errors.length?r.errors:['Name: '+r.name,'Description: '+r.description,'This is structural validation only, not a security or quality review.']){
  const li=document.createElement('li');li.textContent=e;ul.append(li);
 }
 box.append(ul);result.append(box);
});
document.querySelector('#lint-example').addEventListener('click',()=>{input.value='---\nname: example-skill\ndescription: Review a task against explicit criteria.\n---\n\n# Example skill\n\nRead the supplied material. Report findings with evidence and uncertainties.\n';result.replaceChildren();input.focus();});
document.querySelector('#lint-clear').addEventListener('click',()=>{input.value='';result.replaceChildren();input.focus();});
