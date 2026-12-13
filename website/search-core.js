export function normalize(text){
 return String(text??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
export function queryTerms(query){return [...new Set(normalize(query).split(/\s+/).filter(Boolean))].slice(0,24);}
export function searchScore(query,item){
 const terms=queryTerms(query);
 if(!terms.length)return 0;
 const phrase=normalize(query);
 const name=normalize(item.name),slug=normalize(item.slug),aliases=normalize(item.aliases),description=normalize(item.description),other=normalize(item.other);
 const all=[name,slug,aliases,description,other].join(' ');
 if(!terms.every(t=>all.includes(t)))return null;
 let score=0;
 if(name===phrase||slug===phrase)score+=100;
 if(name.includes(phrase))score+=35;
 if(aliases.includes(phrase))score+=20;
 if(description.includes(phrase))score+=10;
 for(const t of terms){
  if(name.split(' ').includes(t))score+=12;
  else if(name.includes(t))score+=7;
  if(aliases.includes(t))score+=5;
  if(description.includes(t))score+=3;
  if(other.includes(t))score+=1;
 }
 return score;
}
export function matchesEvidence(mode,item){
 switch(mode){
  case 'reviewed':return item.status==='review-recorded'||item.status==='concerns-recorded';
  case 'evaluated':return Number(item.runs)>0;
  case 'concerns':return item.status==='concerns-recorded';
  case 'unreviewed':return item.status==='unreviewed';
  default:return true;
 }
}
