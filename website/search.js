import {searchScore,matchesEvidence} from './search-core.js';
const search=document.querySelector('#search'),category=document.querySelector('#category'),source=document.querySelector('#source'),evidence=document.querySelector('#evidence-filter');
const cards=[...document.querySelectorAll('[data-card]')],grid=document.querySelector('#catalog-grid'),count=document.querySelector('#count'),empty=document.querySelector('#empty'),status=document.querySelector('#search-status');
const items=cards.map((card,index)=>({card,index,slug:card.dataset.slug,name:card.dataset.name,description:card.dataset.description,aliases:card.dataset.aliases,other:card.dataset.search,status:card.dataset.review,runs:card.dataset.runs}));
const params=new URLSearchParams(location.search);
search.value=(params.get('q')??'').slice(0,120);
for(const [control,key] of [[category,'category'],[source,'source'],[evidence,'evidence']]){
 const v=params.get(key);if([...control.options].some(o=>o.value===v))control.value=v;
}
function filter(){
 const query=search.value.trim();let n=0;
 const ranked=items.map(item=>{
  const score=searchScore(query,item);
  const show=score!==null&&(!category.value||item.card.dataset.category===category.value)&&(!source.value||item.card.dataset.source===source.value)&&matchesEvidence(evidence.value,item);
  item.card.hidden=!show;if(show)n++;
  return {...item,score:score??-1,show};
 });
 ranked.sort((a,b)=>Number(b.show)-Number(a.show)||b.score-a.score||a.index-b.index);
 // Keep original DOM if the ranking is unchanged, preserving keyboard focus.
 ranked.forEach(({card},index)=>{if(grid.children[index]!==card)grid.insertBefore(card,grid.children[index]??null);});
 count.textContent=n+' '+(n===1?'skill':'skills');empty.hidden=n!==0;status.textContent='';
}
for(const el of [search,category,source,evidence])el.addEventListener(el===search?'input':'change',filter);
document.querySelector('#reset').addEventListener('click',()=>{search.value='';category.value='';source.value='';evidence.value='';filter();search.focus();});
document.addEventListener('keydown',event=>{
 if(event.key==='/'&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!event.isComposing&&!event.target.closest('input,textarea,select,[contenteditable],button')){event.preventDefault();search.focus();}
});
document.querySelector('#share-search').addEventListener('click',async()=>{
 const url=new URL(location.pathname,location.origin);
 if(search.value.trim())url.searchParams.set('q',search.value.trim());
 if(category.value)url.searchParams.set('category',category.value);
 if(source.value)url.searchParams.set('source',source.value);
 if(evidence.value)url.searchParams.set('evidence',evidence.value);
 try{await navigator.clipboard.writeText(url.href);status.textContent='Search link copied.';}catch{status.textContent='Copy this link: '+url.href;}
});
filter();
