import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DashboardTools } from "@/components/DashboardTools";
export default async function Dashboard(){
 const supabase=createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user) redirect("/login");
 const {data:profile}=await supabase.from("profiles").select("*").eq("id",user.id).maybeSingle();
 const {data:sub}=await supabase.from("subscriptions").select("*").eq("user_id",user.id).maybeSingle();
 const active=sub?.status==="active"||sub?.status==="trialing";
 return <main className="wrap"><nav className="nav"><Link className="brand" href="/">TikTok<span>10K</span></Link><div className="navlinks"><span>{user.email}</span><form action="/auth/signout" method="post"><button className="btn secondary">Déconnexion</button></form></div></nav>
 <div className="dashboard"><aside className="side"><b>MON ESPACE</b><a href="#overview">Vue d'ensemble</a><a href="#coach">Coach IA</a><a href="#plan">Plan 30 jours</a><a href="#abonnement">Abonnement</a></aside><div className="mainpanel">
 <h1 style={{fontFamily:"Space Grotesk"}}>Bienvenue dans ton espace 👋</h1><p className="muted">Construis ta régularité, teste tes formats et mesure ce qui fonctionne.</p>
 {!active&&<div className="notice">Ton accès premium n'est pas encore actif. Après ton inscription, active ton offre à 1 € pour débloquer le coach IA.</div>}
 <section id="overview" className="stats"><div className="stat"><span className="muted">Abonnés actuels</span><br/><b>{profile?.followers ?? "—"}</b></div><div className="stat"><span className="muted">Objectif</span><br/><b>10 000</b></div><div className="stat"><span className="muted">Jour du programme</span><br/><b>01 / 30</b></div></section>
 <div className="panel" style={{marginTop:18}} id="abonnement"><h2>Ton abonnement</h2><p className="muted">{active?"Ton accès premium est actif.":"Débloque ton programme personnalisé."} Offre : 1 € pour 7 jours, puis 20 €/mois.</p><form action="/api/checkout" method="post"><button className="btn" disabled={active}>{active?"Abonnement actif":"Activer mon accès — 1 €"}</button></form><p className="fine">Le paiement initial de 1 € est suivi d'un abonnement de 20 €/mois à partir du 8e jour. Résiliation possible à tout moment depuis le portail client lorsqu'il sera configuré.</p></div>
 <div id="coach" style={{marginTop:24}}><DashboardTools active={active}/></div>
 <div className="panel" id="plan" style={{marginTop:18}}><h2>Ton programme de 30 jours</h2><p className="muted">Exemple de routine à adapter à ta niche et à tes résultats.</p>{["Définir une niche et une promesse claire","Étudier 5 créateurs de ton univers","Publier une vidéo avec une accroche forte","Tester un format tutoriel ou storytelling","Analyser la rétention et les commentaires","Réutiliser le meilleur angle avec une nouvelle idée"].map((x,i)=><div className="task" key={i}><input type="checkbox"/>{`Jour ${i+1} — ${x}`}</div>)}</div>
 </div></div></main>;
}