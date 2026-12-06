/* Contact form: validates, then POSTs JSON to /api/contact (functions/api/contact.js). */
const f=document.getElementById('f'),msg=document.getElementById('m'),btn=document.getElementById('sb'),t0=Date.now();
function note(t,ok){msg.style.display='block';msg.style.borderColor=ok?'#B99665':'#9b3b2e';msg.textContent=t}
function chk(id,test,m){const el=document.getElementById(id),er=el.parentNode.querySelector('.er'),bad=!test(el.value.trim());er.textContent=bad?m:'';return !bad}
f.addEventListener('submit',async e=>{e.preventDefault();msg.style.display='none';
const ok=[chk('n',v=>v.length>1,'Enter your name'),chk('p',v=>/^\+?[0-9\s-]{7,15}$/.test(v),'Enter a valid phone number'),chk('e',v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),'Enter a valid email'),chk('s',v=>v,'Choose a service'),chk('d',v=>v.length>9,'Describe your project (10+ characters)')].every(Boolean);
if(!ok)return;btn.disabled=true;btn.textContent='Sending...';
try{const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:f.n.value,phone:f.p.value,email:f.e.value,service:f.s.value,location:f.l.value,message:f.d.value,website:f.website.value,elapsed:Date.now()-t0})});
const j=await r.json().catch(()=>({}));if(r.ok&&j.ok){note('Thank you. Your enquiry has been sent. We will contact you soon.',true);f.reset()}else note((j.error||'Could not send your enquiry.')+' Please call '+window.SITE.phone+' or message us on WhatsApp.',false)}
catch(x){note('Network error. Please call '+window.SITE.phone+' or message us on WhatsApp.',false)}
btn.disabled=false;btn.textContent='Send Enquiry'});
