/* Cloudflare Pages Function: POST /api/contact
   Sends the enquiry to your inbox through Gmail SMTP (smtp.gmail.com:465) using an App Password.
   Required secrets (Cloudflare dashboard > Settings > Variables and Secrets):
     GMAIL_USER          the Gmail address that sends (e.g. teliplaster@gmail.com)
     GMAIL_APP_PASSWORD  16-character Google App Password (spaces optional)
     TO_EMAIL            (optional) where enquiries go; defaults to GMAIL_USER */
import { connect } from 'cloudflare:sockets';
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'Content-Type':'application/json'}});
const clean=(s,n=2000)=>String(s||'').replace(/[\r\n]+/g,' ').trim().slice(0,n);
export async function onRequestPost({request,env}){
  let d;try{d=await request.json()}catch{return J({ok:false,error:'Invalid request.'},400)}
  if(d.website)return J({ok:true}); // honeypot: bots fill this hidden field
  if(d.elapsed<2500)return J({ok:false,error:'Please try again.'},400); // too fast to be a person
  const name=clean(d.name,100),phone=clean(d.phone,30),email=clean(d.email,120),service=clean(d.service,100),loc=clean(d.location,150);
  const message=String(d.message||'').trim().slice(0,3000);
  if(name.length<2||!/^\+?[0-9\s-]{7,15}$/.test(phone)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!service||message.length<10)return J({ok:false,error:'Please check the form fields.'},400);
  if(!env.GMAIL_USER||!env.GMAIL_APP_PASSWORD)return J({ok:false,error:'Email sending is not configured yet.'},503);
  const text=`New website enquiry\n\nName: ${name}\nPhone: ${phone}\nEmail: ${email}\nService: ${service}\nLocation: ${loc||'-'}\n\n${message}\n`;
  try{await sendMail({user:env.GMAIL_USER,pass:env.GMAIL_APP_PASSWORD.replace(/\s/g,''),to:env.TO_EMAIL||env.GMAIL_USER,replyTo:email,subject:`Website enquiry: ${service} (${name})`,text});return J({ok:true})}
  catch(e){console.error('SMTP error',e&&e.message);return J({ok:false,error:'Could not send your enquiry right now.'},502)}
}
const enc=new TextEncoder(),dec=new TextDecoder();
const b64=s=>{let t='';enc.encode(s).forEach(x=>t+=String.fromCharCode(x));return btoa(t)};
async function sendMail({user,pass,to,replyTo,subject,text}){
  const sock=connect({hostname:'smtp.gmail.com',port:465},{secureTransport:'on'});
  const w=sock.writable.getWriter(),r=sock.readable.getReader();let buf='';
  const read=async()=>{for(;;){const m=buf.match(/(?:^|\r\n)(\d{3}) [^\r\n]*\r\n/);if(m){const e=m.index+m[0].length,res=buf.slice(0,e);buf=buf.slice(e);return res}const{value,done}=await r.read();if(done)throw new Error('SMTP closed');buf+=dec.decode(value)}};
  const expect=async c=>{const res=await read(),code=res.trim().split('\r\n').pop().slice(0,3);if(code!==c)throw new Error('SMTP expected '+c+' got '+res.trim())};
  const cmd=async(c,code)=>{await w.write(enc.encode(c+'\r\n'));await expect(code)};
  try{
    await expect('220');await cmd('EHLO teli-plaster.local','250');await cmd('AUTH LOGIN','334');await cmd(b64(user),'334');await cmd(b64(pass),'235');
    await cmd(`MAIL FROM:<${user}>`,'250');await cmd(`RCPT TO:<${to}>`,'250');await cmd('DATA','354');
    const body=b64(text).replace(/(.{76})/g,'$1\r\n');
    const msg=[`From: Teli Plaster Website <${user}>`,`To: <${to}>`,`Reply-To: <${replyTo}>`,`Subject: =?UTF-8?B?${b64(subject)}?=`,'MIME-Version: 1.0','Content-Type: text/plain; charset=utf-8','Content-Transfer-Encoding: base64','',body].join('\r\n');
    await cmd(msg+'\r\n.','250');await w.write(enc.encode('QUIT\r\n'));
  }finally{try{await sock.close()}catch{}}
}
