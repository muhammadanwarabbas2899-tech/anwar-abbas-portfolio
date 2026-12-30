import { type FormEvent, useState } from "react";
import { ArrowUpRight, Send } from "lucide-react";

export default function ContactForm() {
  const [form,setForm] = useState({name:"",email:"",subject:"",message:"",website:""});
  const [status,setStatus] = useState("");
  const [busy,setBusy] = useState(false);
  async function submit(e:FormEvent) {
    e.preventDefault(); setBusy(true); setStatus("");
    try {
      const response = await fetch("/api/contact",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(form)});
      const data = await response.json();
      if(!response.ok) throw new Error(data.error||"Could not send your message.");
      setStatus(data.message); setForm({name:"",email:"",subject:"",message:"",website:""});
    } catch(e) { setStatus(e instanceof Error?e.message:"Something went wrong."); }
    finally { setBusy(false); }
  }
  return <section className="contact-form-wrap section-wrap" id="contact-form"><div><span className="mono-label">SEND A PROJECT BRIEF</span><h2>Tell me what<br/>you're <em>thinking.</em></h2><p>Share the problem, what a good result looks like, and any useful context. I'll review your note and get back to you by email.</p><a href="mailto:sixoratechnologies@gmail.com" className="contact-email">Prefer email? sixoratechnologies@gmail.com <ArrowUpRight size={15}/></a></div><form className="contact-form" onSubmit={submit}><div className="contact-fields"><label>Your name<input required minLength={2} maxLength={80} value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Email address<input required type="email" maxLength={160} value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label></div><label>Subject<input maxLength={120} value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})}/></label><label>Project or message<textarea required minLength={20} maxLength={3000} rows={5} value={form.message} onChange={e=>setForm({...form,message:e.target.value})}/></label><label className="contact-honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={e=>setForm({...form,website:e.target.value})}/></label><button className="contact-send" disabled={busy}>{busy?"Sending…":"Send message"}<Send size={16}/></button>{status&&<p className="contact-form-status" role="status">{status}</p>}</form></section>;
}
