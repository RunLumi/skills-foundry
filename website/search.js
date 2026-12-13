'use strict';
const search=document.querySelector('#search');
const category=document.querySelector('#category');
const cards=[...document.querySelectorAll('[data-search]')];
const count=document.querySelector('#count');
function filter(){const terms=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);let visible=0;for(const card of cards){const show=(!category.value||card.dataset.category===category.value)&&terms.every(t=>card.dataset.search.includes(t));card.hidden=!show;if(show)visible++;}count.textContent=visible+' '+(visible===1?'skill':'skills')+(visible===0?' — try another search.':'');}
search.addEventListener('input',filter);category.addEventListener('change',filter);
