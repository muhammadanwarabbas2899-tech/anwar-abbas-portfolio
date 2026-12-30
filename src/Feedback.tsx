import { type FormEvent, useEffect, useState } from "react";
import { MessageSquareText, Send } from "lucide-react";

type PublicReview = { id:string; name:string; relationship:string; message:string };

export default function Feedback() {
  const [reviews,setReviews] = useState<PublicReview[]>([]);
  const [form,setForm] = useState({name:"",relationship:"",message:"",website:""});
  const [status,setStatus] = useState("");
  const [busy,setBusy] = useState(false);
  useEffect(()=>{ fetch("/api/public").then(r=>r.ok?r.json():null).then(data=>{ if(data&&Array.isArray(data.reviews)) setReviews(data.reviews); }).catch(()=>undefined); },[]);
  async function submit(e:FormEvent) {
    e.preventDefault(); setBusy(true); setStatus("");
    try {
      const response = await fetch("/api/reviews",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(form)});
      const data = await response.json();
      if(!response.ok) throw new Error(data.error||"Could not submit review.");
      setStatus(data.message); setForm({name:"",relationship:"",message:"",website:""});
    } catch(e) { setStatus(e instanceof Error?e.message:"Something went wrong."); }
    finally { setBusy(false); }
  }
  return <section className="feedback-section section-wrap" id="feedback"><div><span className="mono-label">A NOTE FROM YOU</span><h2>Leave a <em>thought.</em></h2><p>Have we worked together or crossed paths on a project? Share a short note. Submissions are reviewed before appearing publicly.</p>{reviews.length>0&&<div className="approved-reviews"><span className="mono-label">APPROVED NOTES</span>{reviews.map(review=><article key={review.id}><p>“{review.message}”</p><strong>{review.name}</strong><small>{review.relationship}</small></article>)}</div>}</div><form className="feedback-form" onSubmit={submit}><div className="feedback-fields"><label>Your name<input required minLength={2} maxLength={70} value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>How do you know Anwar?<input required minLength={2} maxLength={80} placeholder="e.g. Project collaborator" value={form.relationship} onChange={e=>setForm({...form,relationship:e.target.value})}/></label></div><label>Your message<textarea required minLength={15} maxLength={500} rows={4} value={form.message} onChange={e=>setForm({...form,message:e.target.value})}/></label><label className="feedback-honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={e=>setForm({...form,website:e.target.value})}/></label><button className="feedback-submit" disabled={busy}><MessageSquareText size={16}/>{busy?"Sending…":"Submit for review"}<Send size={15}/></button>{status&&<p className="feedback-status" role="status">{status}</p>}</form></section>;
}
