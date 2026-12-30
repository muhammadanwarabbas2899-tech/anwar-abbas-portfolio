import { type FormEvent, useState } from "react";
import { Bot, MessageCircle, Send, X } from "lucide-react";

export default function Assistant() {
  const [open,setOpen] = useState(false);
  const [question,setQuestion] = useState("");
  const [answer,setAnswer] = useState("Hi! I can help with questions about Anwar, his projects, skills, and how to get in touch.");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  async function ask(e:FormEvent) {
    e.preventDefault(); if(!question.trim()) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/ask",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({question})});
      const data = await response.json();
      if(!response.ok) throw new Error(data.error||"Could not answer.");
      setAnswer(data.answer); setQuestion("");
    } catch(e) { setError(e instanceof Error?e.message:"Something went wrong."); }
    finally { setBusy(false); }
  }
  return <div className="assistant-widget"><button className="assistant-launch" onClick={()=>setOpen(!open)} aria-label={open?"Close Ask Anwar":"Open Ask Anwar"}>{open?<X size={20}/>:<MessageCircle size={20}/>}<span>Ask Anwar</span></button>{open&&<section className="assistant-panel"><header><div><Bot size={18}/><span>ASK ANWAR <small>PORTFOLIO GUIDE</small></span></div><button onClick={()=>setOpen(false)} aria-label="Close"><X size={17}/></button></header><div className="assistant-messages"><p>{answer}</p><small>Curated answers from the portfolio · Not a live AI agent</small></div><form onSubmit={ask}><input value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Ask about projects, skills…" maxLength={240}/><button disabled={busy||!question.trim()} aria-label="Send question"><Send size={16}/></button></form>{error&&<small className="assistant-error">{error}</small>}</section>}</div>;
}
