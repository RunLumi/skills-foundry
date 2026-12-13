export const byId=id=>document.getElementById(id);
export function downloadText(filename,contents,type='text/plain'){
 const url=URL.createObjectURL(new Blob([contents],{type:type+';charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function showStatus(el,message){el.textContent=message;}
export const json=x=>JSON.stringify(x,null,2)+'\n';
