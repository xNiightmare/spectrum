'use strict';
const fs=require('node:fs'),path=require('node:path');
const data=require('../site-src/data/catalog');
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arrow='<span class="fa fa-arrow-right" aria-hidden="true"></span>';
const img=(item,cls='')=>`<img class="${cls}" src="${escape(item.image)}" alt="${escape(item.alt||item.name)}" width="570" height="445" loading="lazy" decoding="async">`;
for(const item of [...data.services,...data.products,...data.industries]){
 for(const k of ['name','href','image','description'])if(typeof item[k]!=='string'||!item[k])throw Error(`Invalid catalog field: ${k}`);
 if(!/^[a-z0-9-]+\.html$/.test(item.href)||!fs.existsSync(path.join(__dirname,'..',item.href)))throw Error('Invalid catalog route');
 if(!item.image.startsWith('images/')||item.image.includes('..')||!fs.existsSync(path.join(__dirname,'..',item.image)))throw Error('Invalid catalog image');
}
const renderers={
 services:()=>data.services.map(x=>`<article class="service-card"><a href="${x.href}">${img(x)}<div class="card-copy"><p class="card-category">${escape(x.category)}</p><h3>${escape(x.name)} ${arrow}</h3><p>${escape(x.description)}</p></div></a></article>`).join('\n'),
 products:()=>data.products.map((x,i)=>`<a class="technology-item technology-item-${i}" href="${x.href}">${img(x)}<div><p class="card-category">${escape(x.category)}</p><h3>${escape(x.name)} ${arrow}</h3><p>${escape(x.description)}</p></div></a>`).join('\n'),
 industries:()=>data.industries.map(x=>`<article class="sector-card">${img(x)}<h3>${escape(x.name)}</h3><p>${escape(x.description)}</p><a class="text-link" href="${x.href}">Ver aplicaciones ${arrow}</a></article>`).join('\n'),
 clients:()=>data.clients.map(x=>`<li><img src="${x.image}" alt="${escape(x.name)}" width="150" height="80" loading="lazy" decoding="async"></li>`).join('\n'),
 serviceLinks:()=>data.services.map(x=>`<a href="${x.href}">${escape(x.name)}</a>`).join('\n'),
 productLinks:()=>data.products.map(x=>`<a href="${x.href}">${escape(x.name)}</a>`).join('\n'),
 catalog:()=>[...data.services,...data.products].map(x=>`<a class="solution" data-category="${data.services.includes(x)?'servicio':'producto'}" href="${x.href}">${img(x)}<span class="solution-type">${escape(x.category)}</span><h3>${escape(x.name)} ${arrow}</h3><p>${escape(x.description)}</p></a>`).join('\n'),
 cases:()=>data.cases.length?'<section class="case-studies"><h2>Proyectos documentados</h2>'+data.cases.map(x=>`<article><h3>${escape(x.name)}</h3><p>${escape(x.problem)}</p><p>${escape(x.solution)}</p><p>${escape(x.outcome)}</p></article>`).join('')+'</section>':''
};
module.exports={escape,renderers};
