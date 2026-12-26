'use strict';
const fs=require('node:fs'),path=require('node:path');
const data=require('../site-src/data/catalog');
const media=require('../site-src/data/media');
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
const checkImage=src=>{if(!src.startsWith('images/')||src.includes('..')||!fs.existsSync(path.join(__dirname,'..',src)))throw Error(`Invalid media image: ${src}`);return escape(src);};
const photo=(src,alt,wide)=>`<div class="case-block ${wide?'col-lg-6 col-md-12':'col-lg-4 col-md-6'} col-sm-12"><div class="inner-box"><div class="image"><img src="${src}" alt="${escape(alt)}"><div class="overlay-box"><a href="${src}" data-fancybox="gallery" class="search-icon"><span class="icon flaticon-search"></span></a><div class="content"></div><span class="arrow flaticon-long-arrow-pointing-to-the-right" aria-hidden="true"></span></div></div></div></div>`;
const slide=(src,i)=>`<div class="item${i?'':' active'}"><img src="${src}" alt="Slider ${i+1}" style="width:100%;"></div>`;
const control=(id,side,action,label)=>`<a class="${side} carousel-control" href="#${id}" data-slide="${action}"><span class="sr-only">${label}</span></a>`;
const rendererName=(prefix,key)=>prefix+key[0].toUpperCase()+key.slice(1);
for(const [key,g] of Object.entries(media.galleries))renderers[rendererName('gallery',key)]=()=>g.images.map((src,i)=>photo(checkImage(src),`${g.alt} ${g.first+i}`,g.wide?.includes(src))).join('\n');
for(const [key,images] of Object.entries(media.carousels))renderers[rendererName('carousel',key)]=()=>{const id=`carousel-${key}`;return `<div id="${id}" class="carousel slide">\n<div class="carousel-inner">\n${images.map((src,i)=>slide(checkImage(src),i)).join('\n')}\n</div>\n${control(id,'left','prev','Anterior')}\n${control(id,'right','next','Siguiente')}\n</div>`;};
module.exports={escape,renderers};
