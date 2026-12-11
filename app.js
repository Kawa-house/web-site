/* Plantilla de catálogo KAWA. Todos los datos comerciales vienen de productos.json. */
'use strict';
const grid=document.querySelector('#products');
const template=document.querySelector('#product-template');
const dialog=document.querySelector('#product-dialog');
let products=[],current=null,lastFocus=null,filter='all';
const categoryLabel=c=>({lavamanos:'Lavamanos',mesas:'Mesas'}[c]||c);
const money=p=>new Intl.NumberFormat('es-CR',{style:'currency',currency:p.moneda,maximumFractionDigits:0}).format(p.precio);
const taxLabel=p=>p.ivaIncluido?`IVA del ${p.iva}% incluido`:`IVA del ${p.iva}% no incluido`;
const setText=(selector,value)=>{document.querySelector(selector).textContent=value;};
// Solo rutas de imagen locales o HTTPS. No se interpreta HTML procedente del JSON.
function imageURL(value){
 if(typeof value!=='string'||!value.trim())return null;
 try{const u=new URL(value,document.baseURI);return u.protocol==='https:'||(u.origin===location.origin&&u.protocol==='http:')?u.href:null;}catch{return null;}
}
function paymentURL(value){try{const u=new URL(value);return u.protocol==='https:'?u.href:null;}catch{return null;}}
function validateCatalog(data){
 if(!Array.isArray(data))throw new Error('productos.json debe contener un arreglo.');
 const ids=new Set();
 return data.map((p,i)=>{
  if(!p||typeof p!=='object'||typeof p.ID!=='string'||!p.ID.trim()||ids.has(p.ID))throw new Error(`ID inválido o duplicado en producto ${i+1}.`);
  if(typeof p.Nombre!=='string'||!p.Nombre.trim()||!Number.isFinite(p.precio)||p.precio<0)throw new Error(`Nombre o precio inválido en ${p.ID}.`);
  if(!Array.isArray(p.fotos)||!p.fotos.length||!p.fotos.every(f=>imageURL(f)))throw new Error(`Revisa las fotos de ${p.ID}.`);
  if(p.peso!=null&&(!Number.isFinite(p.peso)||p.peso<=0))throw new Error(`Peso inválido en ${p.ID}.`);
  if(p.tamaño!=null&&(!Array.isArray(p.tamaño)||p.tamaño.length!==3||!p.tamaño.every(n=>Number.isFinite(n)&&n>0)))throw new Error(`Tamaño inválido en ${p.ID}.`);
  if(p.ivaIncluido!=null&&typeof p.ivaIncluido!=='boolean')throw new Error(`ivaIncluido debe ser booleano en ${p.ID}.`);
  if(p.iva!=null&&(!Number.isFinite(p.iva)||p.iva<0||p.iva>100))throw new Error(`IVA inválido en ${p.ID}.`);
  ids.add(p.ID);
  const item={...p,categoria:p.categoria||'lavamanos',nota:typeof p.nota==='string'?p.nota:'',material:typeof p.material==='string'&&p.material.trim()?p.material:'Por confirmar',moneda:p.moneda||'CRC',ivaIncluido:p.ivaIncluido??true,iva:p.iva??13,pagos:p.pagos||{}};
  money(item);return item;
 });
}
function setImage(img,url,alt){img.hidden=false;img.alt=alt;img.src=imageURL(url);img.onerror=()=>{img.hidden=true;img.alt='Imagen no disponible';};}
function render(){
 grid.replaceChildren();const selected=products.filter(p=>filter==='all'||p.categoria===filter);
 for(const p of selected){
  const card=template.content.cloneNode(true);const button=card.querySelector('button');
  button.setAttribute('aria-label',`Ver ${p.Nombre}`);button.addEventListener('click',()=>openProduct(p));
  setImage(card.querySelector('img'),p.fotos[0],`${p.Nombre} · ${categoryLabel(p.categoria)}`);
  card.querySelector('h3').textContent=p.Nombre;card.querySelector('.product-subtitle').textContent=`${categoryLabel(p.categoria)} en piedra natural`;
  card.querySelector('.amount').textContent=money(p);card.querySelector('.tax-label').textContent=taxLabel(p);grid.append(card);
 }
 if(!selected.length){const p=document.createElement('p');p.className='empty-category';p.textContent=filter==='mesas'?'Nuestra colección de mesas llegará pronto. Descubre los lavamanos KAWA.':'No hay piezas disponibles en esta categoría.';grid.append(p);}
 setText('#count',`${selected.length} ${selected.length===1?'pieza':'piezas'}`);
}
function updateHero(){const p=products[0];const img=document.querySelector('#hero-product-image');if(!p){img.hidden=true;setText('#hero-name','');return;}setImage(img,p.fotos[0],`${p.Nombre}: piedra natural`);setText('#hero-name',p.Nombre);setText('#hero-category',`FORMA NATURAL / ${categoryLabel(p.categoria).toUpperCase()}`);}
function openProduct(p){
 current=p;lastFocus=document.activeElement;setText('#detail-name',p.Nombre);setText('#detail-category',categoryLabel(p.categoria));setText('#detail-price',`${money(p)} · ${taxLabel(p)}`);setText('#detail-description',p.nota);setText('#detail-material',p.material);setText('#detail-size',p.tamaño?`${p.tamaño.join(' × ')} cm (largo × ancho × alto)`:'Por confirmar');setText('#detail-weight',p.peso!=null?`${p.peso} kg`:'Por confirmar');
 const main=document.querySelector('#detail-image'),thumbs=document.querySelector('#gallery-thumbnails');thumbs.replaceChildren();setImage(main,p.fotos[0],`${p.Nombre}, imagen 1`);
 if(p.fotos.length>1)p.fotos.forEach((photo,index)=>{const b=document.createElement('button');b.setAttribute('aria-label',`Ver foto ${index+1} de ${p.Nombre}`);b.setAttribute('aria-pressed',String(index===0));const img=document.createElement('img');setImage(img,photo,'');b.append(img);b.addEventListener('click',()=>{setImage(main,photo,`${p.Nombre}, imagen ${index+1}`);thumbs.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));});thumbs.append(b);});
 setText('#payment-status',p.pagos.tarjeta||p.pagos.crypto?'El pago se abrirá en el sitio del proveedor. Confirma el envío antes de pagar.':'Modo demostración. No se realizará ningún cobro.');dialog.showModal();document.body.style.overflow='hidden';
}
async function loadCatalog(){
 grid.setAttribute('aria-busy','true');setText('#count','Cargando catálogo…');
 try{
  const response=await fetch('productos.json',{cache:'no-store'});if(!response.ok)throw new Error(`HTTP ${response.status}`);
  products=validateCatalog(await response.json());setText('#total-products',String(products.length));updateHero();render();
 }catch(error){
  console.error('Catálogo KAWA:',error.message);products=[];setText('#total-products','0');setText('#count','Catálogo no disponible');document.querySelector('#hero-product-image').hidden=true;grid.replaceChildren();
  const box=document.createElement('div');box.className='catalog-status';box.setAttribute('role','alert');const text=document.createElement('p');text.textContent=location.protocol==='file:'?'Para cargar productos.json abre esta carpeta mediante un servidor local o súbela a tu hosting. Consulta LEEME.md.':'No se pudo cargar el catálogo. Inténtalo de nuevo en un momento.';const button=document.createElement('button');button.className='button';button.textContent='Reintentar';button.onclick=loadCatalog;box.append(text,button);grid.append(box);
 }finally{grid.setAttribute('aria-busy','false');}
}
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(el=>{el.classList.toggle('active',el===b);el.setAttribute('aria-pressed',String(el===b));});render();}));
document.querySelector('.close').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});dialog.addEventListener('close',()=>{document.body.style.overflow='';lastFocus?.focus();});
document.querySelectorAll('[data-pay]').forEach(b=>b.addEventListener('click',()=>{if(!current)return;const url=current.pagos[b.dataset.pay==='card'?'tarjeta':'crypto'];if(!url){setText('#payment-status','Este método de pago aún no está configurado. No se realizará ningún cobro.');return;}const safe=paymentURL(url);if(!safe){setText('#payment-status','El enlace de pago no es válido. Contacta con KAWA.');return;}window.open(safe,'_blank','noopener,noreferrer');}));
loadCatalog();
