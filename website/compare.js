const root=document.getElementById('compare-root'),items=JSON.parse(root.dataset.items),bySlug=new Map(items.map(e=>[e.slug,e]));
const left=document.getElementById('compare-left'),right=document.getElementById('compare-right'),output=document.getElementById('compare-output'),status=document.getElementById('compare-status');
const params=new URLSearchParams(location.search);
if(bySlug.has(params.get('a')))left.value=params.get('a');
if(bySlug.has(params.get('b')))right.value=params.get('b');
function cell(row,value){const td=document.createElement('td');td.textContent=value;row.append(td);}
function render(){
 output.replaceChildren();status.textContent='';
 const a=bySlug.get(left.value),b=bySlug.get(right.value);
 if(!a||!b||a.slug===b.slug){status.textContent='Select two different skills.';return;}
 const table=document.createElement('table'),caption=document.createElement('caption');caption.textContent='Descriptive comparison — not an effectiveness ranking';table.append(caption);
 const head=document.createElement('thead'),header=document.createElement('tr');
 for(const name of ['Attribute',a.name,b.name]){const th=document.createElement('th');th.scope='col';th.textContent=name;header.append(th);}head.append(header);table.append(head);
 const body=document.createElement('tbody');
 const rows=[['Purpose',x=>x.description],['Author',x=>x.author],['License',x=>x.license],['Source',x=>x.source.type],['Declared capabilities',x=>x.permissions.join('; ')||'None declared'],['Review status',x=>x.status],['Recorded evaluation runs',x=>String(x.runs)],['Source identity',x=>x.sourceKey]];
 for(const [label,get] of rows){const tr=document.createElement('tr'),th=document.createElement('th');th.scope='row';th.textContent=label;tr.append(th);cell(tr,get(a));cell(tr,get(b));body.append(tr);}
 table.append(body);const wrap=document.createElement('div');wrap.className='table-wrap';wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Skill comparison table');wrap.tabIndex=0;wrap.append(table);output.append(wrap);
 const links=document.createElement('p');
 for(const item of [a,b]){const link=document.createElement('a');link.href='/skills/skill/'+item.slug+'/';link.textContent='Inspect '+item.name;links.append(link,document.createTextNode('  '));}output.append(links);
}
left.addEventListener('change',render);right.addEventListener('change',render);
document.getElementById('compare-share').addEventListener('click',async()=>{
 if(!bySlug.has(left.value)||!bySlug.has(right.value)||left.value===right.value){status.textContent='Select two different skills first.';return;}
 const url=new URL(location.pathname,location.origin);url.searchParams.set('a',left.value);url.searchParams.set('b',right.value);
 try{await navigator.clipboard.writeText(url.href);status.textContent='Comparison link copied.';}catch{status.textContent='Clipboard unavailable: '+url.href;}
});
render();
