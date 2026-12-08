"use client";
import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";
export function AuthForm({mode}:{mode:"login"|"signup"}) {
 const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [msg,setMsg]=useState(""); const [busy,setBusy]=useState(false); const router=useRouter();
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setMsg("");
  const supabase=createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  const result=mode==="signup"?await supabase.auth.signUp({email,password,options:{emailRedirectTo:location.origin+"/dashboard"}}):await supabase.auth.signInWithPassword({email,password});
  setBusy(false); if(result.error){setMsg(result.error.message);return;}
  if(mode==="signup"&&!result.data.session){setMsg("Vérifie ta boîte mail pour confirmer ton adresse, puis connecte-toi.");return;}
  router.push("/dashboard");router.refresh();
 }
 return <form className="form" onSubmit={submit}><div className="pill">ESPACE MEMBRE</div><h1>{mode==="signup"?"Créer ton compte":"Content de te revoir"}</h1><p className="muted">{mode==="signup"?"Inscris-toi pour construire ton plan TikTok.":"Connecte-toi à ton espace TikTok10K."}</p><label className="muted">Adresse e-mail</label><input className="field" type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="toi@exemple.fr"/><label className="muted">Mot de passe (8 caractères minimum)</label><input className="field" type="password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/><button className="btn" style={{width:"100%"}} disabled={busy}>{busy?"Chargement…":mode==="signup"?"Créer mon compte":"Me connecter"}</button>{msg&&<p className="muted">{msg}</p>}<p className="muted">{mode==="signup"?"Déjà inscrit ? ":"Pas encore de compte ? "}<a href={mode==="signup"?"/login":"/signup"}>{mode==="signup"?"Connexion":"Créer un compte"}</a></p></form>
}