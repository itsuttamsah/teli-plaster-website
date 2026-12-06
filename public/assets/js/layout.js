/* Shared header, footer, WhatsApp button, lightbox and image loader.
   Edit navigation in NAV below. Business details live in config.js. */
(function(){
const S=window.SITE,I=window.ICONS;
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const NAV=[['/','Home'],['/about','About Us'],['/services/','Services'],['/projects','Projects'],['/gallery','Gallery'],['/contact','Contact Us']];
const path=location.pathname.replace(/index\.html$/,'').replace(/\.html$/,'').replace(/(.)\/$/,'$1')||'/';
const on=h=>h==='/'?path==='/':path.startsWith(h.replace(/\/$/,''));
const links=NAV.map(n=>`<a href="${n[0]}" class="${on(n[0])?'on':''}" ${on(n[0])?'aria-current="page"':''}>${n[1]}</a>`).join('');
document.getElementById('site-header').innerHTML=`<header class="site-header"><div class="w hd"><a class="lg" href="/" aria-label="${S.name} home"><img src="/assets/images/logo/logo.png" alt="${S.name} logo" width="48" height="48"><span>Teli Plaster<br>Cornice Service</span></a><nav id="nav" aria-label="Main">${links}<a class="b" href="/contact">Request a Quote</a></nav><a class="b hq" href="/contact">Request a Quote</a><button class="mb" id="mb" type="button" aria-label="Open menu" aria-controls="nav" aria-expanded="false">${ic('menu')}</button></div></header>`;
const hq=document.querySelector('.hq');hq.style.cssText='';
const header=document.querySelector('.site-header'),nav=document.getElementById('nav'),menuButton=document.getElementById('mb');
function setMenu(open){nav.classList.toggle('open',open);menuButton.innerHTML=ic(open?'x':'menu');menuButton.setAttribute('aria-label',open?'Close menu':'Open menu');menuButton.setAttribute('aria-expanded',String(open))}
menuButton.onclick=()=>setMenu(menuButton.getAttribute('aria-expanded')!=='true');
nav.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menuButton.getAttribute('aria-expanded')==='true'){setMenu(false);menuButton.focus()}});
document.addEventListener('click',e=>{if(menuButton.getAttribute('aria-expanded')==='true'&&!header.contains(e.target))setMenu(false)});
window.addEventListener('resize',()=>{if(window.innerWidth>900)setMenu(false)});
let scrollQueued=false;
function updateHeader(){header.classList.toggle('is-scrolled',window.scrollY>12);scrollQueued=false}
window.addEventListener('scroll',()=>{if(!scrollQueued){scrollQueued=true;window.requestAnimationFrame(updateHeader)}},{passive:true});
updateHeader();
const soc=['facebook','instagram'].filter(k=>S.social[k]).map(k=>`<a href="${S.social[k]}" target="_blank" rel="noopener" aria-label="${k}">${ic(k)}</a>`).join('');
document.getElementById('site-footer').innerHTML=`<footer><div class="w"><div class="g g4"><div><img class="fl" src="/assets/images/logo/logo.png" alt="${S.name} logo"><h3>${S.name}</h3><p>Specializing in decorative plaster cornices, ceiling mouldings, and professional interior finishing services in Pokhara, Nepal.</p>${soc?`<div class="soc">${soc}</div>`:''}</div><div><h3>Quick Links</h3>${NAV.map(n=>`<a href="${n[0]}">${n[1]}</a>`).join('')}<a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Use</a></div><div><h3>Our Services</h3>${S.services.map(s=>`<a href="/services/${s.slug}">${s.title}</a>`).join('')}</div><div><h3>Contact</h3><p>${S.address}</p><a href="${S.phoneHref}">${S.phone}</a><a href="mailto:${S.email}">${S.email}</a><a href="${S.map}" target="_blank" rel="noopener">Get Directions</a></div></div><div class="fb"><span>&copy; 2026 ${S.name}. All Rights Reserved.</span><span>Website by <a href="https://uttamsah.com.np" target="_blank" rel="noopener noreferrer">Suhani Technologies</a></span></div></div></footer><a class="wf" href="${S.waLink}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${window.WA_SVG}</a><div id="lb" role="dialog" aria-modal="true" aria-label="Image viewer"><button class="n" style="left:12px" id="lp" aria-label="Previous">${ic('left')}</button><div class="in" id="lc"></div><button class="n" style="right:12px" id="ln" aria-label="Next">${ic('right')}</button><button class="n" style="top:16px;right:12px" id="lx" aria-label="Close">${ic('x')}</button></div>`;
/* Image loader: shows the photo if the file exists, otherwise keeps the neutral fallback. */
window.loadImg=function(el,src,alt){const im=new Image();im.loading='lazy';im.alt=alt||'';im.onload=()=>{el.classList.add('has');el.dataset.ok=src};im.onerror=()=>im.remove();el.appendChild(im);im.src=src};
document.querySelectorAll('[data-src]').forEach(el=>{const s=el.dataset.src;if(el.hasAttribute('data-bg')){const t=new Image();t.onload=()=>{el.style.backgroundImage=`linear-gradient(rgba(41,39,37,.62),rgba(41,39,37,.6)),url(${s})`};t.src=s}else loadImg(el,s,el.dataset.alt)});
/* Lightbox */
let L=[],k=0;const lb=document.getElementById('lb');
window.openLightbox=function(items,i){L=items;show(i)};
function show(i){k=(i+L.length)%L.length;const it=L[k];document.getElementById('lc').innerHTML=(it.src?`<img src="${it.src}" alt="${it.title}" style="max-width:100%;max-height:78vh">`:`<div class="ph"><div class="phi"><b>${it.title}</b><span>Photo coming soon</span></div></div>`)+`<p style="margin-top:12px;color:#fff">${it.title} (${k+1} / ${L.length})</p>`;lb.classList.add('on')}
document.getElementById('lp').onclick=()=>show(k-1);document.getElementById('ln').onclick=()=>show(k+1);document.getElementById('lx').onclick=()=>lb.classList.remove('on');
document.addEventListener('keydown',e=>{if(!lb.classList.contains('on'))return;if(e.key==='Escape')lb.classList.remove('on');if(e.key==='ArrowLeft')show(k-1);if(e.key==='ArrowRight')show(k+1)});
})();
