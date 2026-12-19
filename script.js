const menu=document.querySelector('.menu'),nav=document.querySelector('.nav');
menu?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));document.body.classList.toggle('menu-open',open)});
document.querySelectorAll('.nav nav a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu?.setAttribute('aria-expanded','false');document.body.classList.remove('menu-open')}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){nav?.classList.remove('open');menu?.setAttribute('aria-expanded','false');document.body.classList.remove('menu-open')}});
const year=document.getElementById('year');if(year)year.textContent=new Date().getFullYear();
const sections=document.querySelectorAll('main>section');
if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 document.documentElement.classList.add('reveal-ready');
 sections.forEach(section=>{section.classList.add('reveal');new IntersectionObserver((entries,observer)=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}}),{threshold:.12,rootMargin:'0px 0px -35px 0px'}).observe(section)});
}else{sections.forEach(section=>section.classList.add('is-visible'))}

/* Assemble the Play APK from Pages-safe static chunks (single-file asset limit: 25 MiB). */
const apkCta=document.querySelector('[data-apk-download]');
if(apkCta){
 const status=apkCta.nextElementSibling;
 const originalLabel=apkCta.textContent.trim();
 apkCta.addEventListener('click',async event=>{
  event.preventDefault();
  if(apkCta.dataset.busy==='1')return;
  apkCta.dataset.busy='1';apkCta.setAttribute('aria-busy','true');
  apkCta.textContent='PREPARING DOWNLOAD…';
  if(status)status.textContent='';
  try{
   const manifestResponse=await fetch('/downloads/manifest.json',{cache:'no-store'});
   if(!manifestResponse.ok)throw new Error('Download package is not published yet.');
   const manifest=await manifestResponse.json();
   if(!Array.isArray(manifest.parts)||!manifest.parts.length||!manifest.sha256)throw new Error('Invalid download manifest.');
   const buffers=[];
   for(const part of manifest.parts){
    const response=await fetch('/downloads/'+encodeURIComponent(part),{cache:'no-store'});
    if(!response.ok)throw new Error('A download part could not be retrieved.');
    buffers.push(await response.arrayBuffer());
   }
   const apk=new Blob(buffers,{type:'application/vnd.android.package-archive'});
   if(manifest.size&&apk.size!==manifest.size)throw new Error('Downloaded file size does not match.');
   const digest=await crypto.subtle.digest('SHA-256',await apk.arrayBuffer());
   const actual=[...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('');
   if(actual!==manifest.sha256.toLowerCase())throw new Error('APK integrity check failed.');
   const url=URL.createObjectURL(apk),download=document.createElement('a');
   download.href=url;download.download='Liquid-Play.apk';document.body.appendChild(download);download.click();download.remove();
   setTimeout(()=>URL.revokeObjectURL(url),60000);
   apkCta.textContent='DOWNLOAD STARTED';
  }catch(error){
   if(status)status.textContent=error.message||'Download failed. Please try again.';
   apkCta.textContent=originalLabel;
  }finally{
   delete apkCta.dataset.busy;apkCta.removeAttribute('aria-busy');
  }
 });
}
