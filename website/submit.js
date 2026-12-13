const val=id=>document.querySelector('#nom-'+id).value.trim();
const status=document.querySelector('#nom-status'),output=document.querySelector('#nom-output');
for(const input of document.querySelectorAll('[id^="nom-"]')){
 if(input.matches('input,textarea'))input.addEventListener('input',()=>{output.textContent='';status.textContent='';});
}
document.querySelector('#nom-prepare').addEventListener('click',()=>{
 const repo=val('repo'),revision=val('revision'),path=val('path'),license=val('license'),purpose=val('purpose');
 output.textContent='';
 if(!/^https:\/\/github\.com\/[A-Za-z0-9][A-Za-z0-9-]{0,38}\/[A-Za-z0-9_.-]+\/?$/.test(repo)||repo.replace(/\/$/,'').split('/').some(s=>s==='.'||s==='..')){status.textContent='Enter a public GitHub owner/repository URL.';return;}
 if(!/^[a-f0-9]{40}$/i.test(revision)){status.textContent='Enter a 40-character commit SHA.';return;}
 if(path!=='.'&&(!/^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/.test(path)||path.split('/').some(s=>s==='.'||s==='..'))){status.textContent='Enter a safe relative skill directory or .';return;}
 if(!license||!purpose){status.textContent='Provide author, license and purpose.';return;}
 output.textContent=['Repository: '+repo.replace(/\/$/,''),'Revision: '+revision.toLowerCase(),'Skill path: '+path,'License and author: '+license,'Purpose, permissions and limitations:\n'+purpose].join('\n\n');
 status.textContent='Prepared locally. Review and copy into GitHub yourself.';
});
