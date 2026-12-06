/* Renders <div data-gallery="projects|gallery" data-limit="4" data-filters></div>.
   Image lists are in config.js. Missing image files show a clear fallback. */
document.querySelectorAll('[data-gallery]').forEach(root=>{
const S=window.SITE,all=(root.dataset.gallery==='gallery'?S.gallery:S.projects),lim=+root.dataset.limit||999;
const list=all.slice(0,lim);let shown=list;
const ph='<span class="phi"><svg viewBox="0 0 54 20"><path d="M2 18c8 0 8-8 16-8h18c8 0 8 8 16 8M2 12c8 0 8-8 16-8h18c8 0 8 8 16 8"/></svg>';
const g=document.createElement('div');g.className='g g3';
function draw(){g.innerHTML='';shown.forEach((m,i)=>{const b=document.createElement('button');b.className='ph';b.setAttribute('aria-label','View '+m.title);b.innerHTML=ph+'<b>'+m.title+'</b><span>Photo coming soon</span></span>';loadImg(b,m.src,m.title);b.onclick=()=>openLightbox(shown.map((x,j)=>({title:x.title,src:g.children[j].dataset.ok||null})),i);g.appendChild(b)})}
if(root.hasAttribute('data-filters')){const f=document.createElement('div');f.className='flt';f.setAttribute('role','group');
['All',...S.categories.map(c=>c.name)].forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;if(!i)b.className='on';b.onclick=()=>{f.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));shown=n==='All'?list:list.filter(m=>m.category===n);draw()};f.appendChild(b)});root.appendChild(f)}
root.appendChild(g);draw();});
