'use strict';
document.addEventListener('click',async event=>{
 const button=event.target.closest('button[data-copy]');
 if(!button)return;
 const target=document.getElementById(button.dataset.copy);
 if(!target)return;
 let message=button.nextElementSibling;
 if(!message?.classList.contains('copy-message')){
  message=document.createElement('span');message.className='copy-message';message.setAttribute('role','status');button.after(message);
 }
 const content=target.textContent;
 if(!content.trim()){message.textContent='Nothing to copy yet.';return;}
 try{await navigator.clipboard.writeText(content);message.textContent='Copied.';}
 catch{message.textContent='Copy unavailable. Select the text manually.';}
});
