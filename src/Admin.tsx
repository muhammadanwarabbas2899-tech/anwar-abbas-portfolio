import { type FormEvent, useCallback, useEffect, useState } from "react";
import { ArrowLeft, Check, Eye, EyeOff, Inbox, LogOut, MessageSquare, Plus, RefreshCw, Save, ShieldCheck, Trash2, X } from "lucide-react";

type Project = { id:string; slug:string; title:string; category:string; description:string; tags:string[]; url:string; visual:string; sort_order:number; published:number };
type Review = { id:string; name:string; relationship:string; message:string; status:string; created_at:string };
type Message = { id:string; name:string; email:string; subject:string; message:string; status:string; created_at:string };
type Dashboard = { projects:Project[]; reviews:Review[]; messages:Message[]; counts:{projects:number;pendingReviews:number;unreadMessages:number} };
const emptyProject = { title:"", slug:"", category:"", description:"", tags:"", url:"", visual:"project", sort_order:10, published:true };

async function api(path:string, options:RequestInit = {}) {
  const response = await fetch("/api/"+path, { ...options, credentials:"same-origin", headers:{ "content-type":"application/json", ...(options.headers || {}) } });
  const data = await response.json().catch(()=>({error:"Unexpected server response."}));
  if (!response.ok) throw new Error(data.error || "Request failed.");
  return data;
}

export default function Admin() {
  const [authenticated,setAuthenticated] = useState(false);
  const [password,setPassword] = useState("");
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");
  const [data,setData] = useState<Dashboard|null>(null);
  const [tab,setTab] = useState<"projects"|"reviews"|"messages">("projects");
  const [editing,setEditing] = useState<typeof emptyProject|null>(null);
  const [editingId,setEditingId] = useState("");
  const [showPassword,setShowPassword] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const result = await api("admin/dashboard"); setData(result); setAuthenticated(true); }
    catch (e) { setAuthenticated(false); const message = e instanceof Error ? e.message : "Could not load dashboard."; setError(message === "Authentication required." ? "" : message); }
    finally { setLoading(false); }
  }, []);

  useEffect(()=>{ void load(); },[load]);

  async function login(e:FormEvent) {
    e.preventDefault(); setLoading(true); setError("");
    try { await api("admin/login",{method:"POST",body:JSON.stringify({password})}); setPassword(""); await load(); }
    catch(e) { setError(e instanceof Error ? e.message : "Sign-in failed."); }
    finally { setLoading(false); }
  }
  async function logout() { await api("admin/logout",{method:"POST",body:"{}"}).catch(()=>{}); setAuthenticated(false); setData(null); }

  async function saveProject(e:FormEvent) {
    e.preventDefault(); if (!editing) return; setLoading(true); setError("");
    try {
      const payload = {...editing, tags:editing.tags.split(",").map(t=>t.trim()).filter(Boolean)};
      await api("admin/projects"+(editingId?"/"+editingId:""),{method:"POST",body:JSON.stringify(payload)});
      setNotice("Project saved."); setEditing(null); setEditingId(""); await load();
    } catch(e) { setError(e instanceof Error ? e.message : "Could not save project."); }
    finally { setLoading(false); }
  }
  async function removeProject(id:string) {
    if (!window.confirm("Delete this project permanently?")) return;
    try { await api("admin/projects/"+id,{method:"DELETE"}); setNotice("Project deleted."); await load(); }
    catch(e) { setError(e instanceof Error ? e.message : "Could not delete project."); }
  }
  async function updateReview(id:string,status:string) { try { await api("admin/reviews/"+id,{method:"PATCH",body:JSON.stringify({status})}); await load(); } catch(e) { setError(e instanceof Error?e.message:"Review update failed."); } }
  async function updateMessage(id:string,status:string) { try { await api("admin/messages/"+id,{method:"PATCH",body:JSON.stringify({status})}); await load(); } catch(e) { setError(e instanceof Error?e.message:"Message update failed."); } }

  if (!authenticated) return <div className="admin-gate"><a href="/" className="admin-back"><ArrowLeft size={16}/> Back to portfolio</a><form className="admin-login" onSubmit={login}><div className="admin-mark"><ShieldCheck size={24}/></div><span className="admin-kicker">PRIVATE WORKSPACE</span><h1>Admin sign in</h1><p>This area is restricted to the portfolio owner.</p><label>ADMIN PASSWORD</label><div className="admin-password"><input autoComplete="current-password" type={showPassword?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} required/><button type="button" onClick={()=>setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div>{error&&<p className="admin-error">{error}</p>}<button className="admin-primary" disabled={loading}>{loading?"Checking…":"Sign in securely"}</button></form></div>;

  return <div className="admin-shell"><aside className="admin-sidebar"><a href="/" className="admin-logo">A<span>.</span><small>ADMIN / WORKSPACE</small></a><div className="admin-side-label">MANAGE CONTENT</div>{(["projects","reviews","messages"] as const).map(key=><button key={key} className={tab===key?"active":""} onClick={()=>setTab(key)}>{key==="projects"?<Save size={17}/>:key==="reviews"?<MessageSquare size={17}/>:<Inbox size={17}/>}<span>{key[0].toUpperCase()+key.slice(1)}</span>{key==="reviews"&&data?.counts.pendingReviews? <b>{data.counts.pendingReviews}</b>:null}{key==="messages"&&data?.counts.unreadMessages?<b>{data.counts.unreadMessages}</b>:null}</button>)}<div className="admin-sidebar-bottom"><span><i/> SESSION ACTIVE</span><button onClick={logout}><LogOut size={16}/> Sign out</button></div></aside><main className="admin-main"><header className="admin-topbar"><div><span className="admin-kicker">ANWAR ABBAS / CONTROL ROOM</span><h1>{tab==="projects"?"Projects":tab==="reviews"?"Visitor reviews":"Contact inbox"}</h1></div><div className="admin-actions"><button className="admin-icon-button" onClick={()=>void load()} aria-label="Refresh"><RefreshCw size={17}/></button><a href="/" className="admin-view-site">View site <ArrowLeft size={15}/></a></div></header>{error&&<div className="admin-alert">{error}</div>}{notice&&<div className="admin-notice">{notice}<button onClick={()=>setNotice("")}><X size={14}/></button></div>}
  {tab==="projects"&&<><div className="admin-stats"><div><span>PROJECTS</span><strong>{data?.counts.projects??0}</strong></div><div><span>PENDING REVIEWS</span><strong>{data?.counts.pendingReviews??0}</strong></div><div><span>UNREAD MESSAGES</span><strong>{data?.counts.unreadMessages??0}</strong></div></div><div className="admin-section-head"><div><span className="admin-kicker">PORTFOLIO CONTENT</span><h2>Project library</h2></div><button className="admin-primary small" onClick={()=>{setEditing({...emptyProject});setEditingId("");}}> <Plus size={16}/> Add project</button></div>{editing&&<form className="admin-project-form" onSubmit={saveProject}><div className="admin-form-heading"><h3>{editingId?"Edit project":"New project"}</h3><button type="button" onClick={()=>setEditing(null)}><X size={17}/></button></div><div className="admin-form-grid">{(["title","slug","category","url","visual","sort_order"] as const).map(k=><label key={k}>{k.replace("_"," ").toUpperCase()}<input value={String(editing[k])} onChange={e=>setEditing({...editing,[k]:k==="sort_order"?Number(e.target.value):e.target.value})} required={["title","slug","category"].includes(k)}/></label>)}<label className="wide">DESCRIPTION<textarea value={editing.description} onChange={e=>setEditing({...editing,description:e.target.value})} required/></label><label className="wide">TAGS (COMMA SEPARATED)<input value={editing.tags} onChange={e=>setEditing({...editing,tags:e.target.value})}/></label><label className="admin-check"><input type="checkbox" checked={editing.published} onChange={e=>setEditing({...editing,published:e.target.checked})}/> Published on public site</label></div><button className="admin-primary" disabled={loading}><Save size={15}/> Save project</button></form>}<div className="admin-record-list">{data?.projects.map(p=><article className="admin-record" key={p.id}><div><span>{p.category} · {p.published?"PUBLISHED":"DRAFT"}</span><h3>{p.title}</h3><p>{p.description}</p><small>{p.tags.join(" · ")}</small></div><div className="admin-record-actions"><button onClick={()=>{setEditing({...p,tags:p.tags.join(", "),published:Boolean(p.published)});setEditingId(p.id);}}>Edit</button><button className="danger" onClick={()=>void removeProject(p.id)}><Trash2 size={15}/></button></div></article>)}</div></>}
  {tab==="reviews"&&<div className="admin-record-list">{data?.reviews.length?data.reviews.map(r=><article className="admin-record" key={r.id}><div><span>{r.relationship} · {r.status.toUpperCase()} · {new Date(r.created_at).toLocaleDateString()}</span><h3>{r.name}</h3><p>{r.message}</p></div><div className="admin-record-actions">{r.status!=="approved"&&<button onClick={()=>void updateReview(r.id,"approved")}><Check size={14}/> Approve</button>}{r.status!=="rejected"&&<button className="danger" onClick={()=>void updateReview(r.id,"rejected")}><X size={14}/> Reject</button>}</div></article>):<p className="admin-empty">No visitor reviews yet.</p>}</div>}
  {tab==="messages"&&<div className="admin-record-list">{data?.messages.length?data.messages.map(m=><article className="admin-record" key={m.id}><div><span>{m.status.toUpperCase()} · {new Date(m.created_at).toLocaleString()}</span><h3>{m.subject||"New message"} — {m.name}</h3><p>{m.message}</p><a className="admin-email" href={"mailto:"+encodeURIComponent(m.email)}>{m.email}</a></div><div className="admin-record-actions">{m.status!=="read"&&<button onClick={()=>void updateMessage(m.id,"read")}>Mark read</button>}{m.status!=="archived"&&<button onClick={()=>void updateMessage(m.id,"archived")}>Archive</button>}</div></article>):<p className="admin-empty">Your inbox is clear.</p>}</div>}</main></div>;
}
