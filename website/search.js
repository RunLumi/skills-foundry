const search=document.querySelector('#search'),category=document.querySelector('#category'),source=document.querySelector('#source');
const cards=[...document.querySelectorAll('[data-card]')],count=document.querySelector('#count'),empty=document.querySelector('#empty'),status=document.querySelector('#search-status');
const params=new URLSearchParams(location.search);
search.value=(params.get('q')??'').slice(0,120);
for(const [control,key] of [[category,'category'],[source,'source']]){
 const v=params.get(key);if([...control.options].some(o=>o.value===v))control.value=v;
}
function filter(){
 const terms=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);let n=0;
 for(const card of cards){
  const show=(!category.value||card.dataset.category===category.value)&&(!source.value||card.dataset.source===source.value)&&terms.every(t=>card.dataset.search.includes(t));
  card.hidden=!show;if(show)n++;
 }
 count.textContent=n+' '+(n===1?'skill':'skills');empty.hidden=n!==0;status.textContent='';
}
for(const el of [search,category,source])el.addEventListener(el===search?'input':'change',filter);
document.querySelector('#reset').addEventListener('click',()=>{search.value='';category.value='';source.value='';filter();search.focus();});
document.querySelector('#share-search').addEventListener('click',async()=>{
 const url=new URL(location.pathname,location.origin);
 if(search.value.trim())url.searchParams.set('q',search.value.trim());
 if(category.value)url.searchParams.set('category',category.value);
 if(source.value)url.searchParams.set('source',source.value);
 try{await navigator.clipboard.writeText(url.href);status.textContent='Search link copied.';}catch{status.textContent='Clipboard unavailable.';}
});
filter();
