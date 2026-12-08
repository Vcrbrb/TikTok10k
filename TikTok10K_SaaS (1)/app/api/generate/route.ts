import OpenAI from "openai";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
export async function POST(req:Request){
 const supabase=createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return NextResponse.json({error:"Connecte-toi pour continuer."},{status:401});
 const {data:sub}=await supabaseAdmin.from("subscriptions").select("status").eq("user_id",user.id).maybeSingle();
 if(!sub||!["active","trialing"].includes(sub.status))return NextResponse.json({error:"Abonnement requis."},{status:402});
 if(!process.env.OPENAI_API_KEY)return NextResponse.json({error:"Le coach IA n'est pas encore configuré. Ajoute OPENAI_API_KEY."},{status:503});
 const input=await req.json();const niche=String(input.niche||"").slice(0,160);const goal=String(input.goal||"10 000 abonnés").slice(0,120);const kind=String(input.kind||"Idées de vidéos").slice(0,100);
 if(!niche)return NextResponse.json({error:"Indique ta niche."},{status:400});
 const ai=new OpenAI({apiKey:process.env.OPENAI_API_KEY});
 const completion=await ai.chat.completions.create({model:"gpt-4o-mini",messages:[
  {role:"system",content:"Tu es un coach éditorial TikTok francophone. Donne des conseils concrets, éthiques et réalistes. Ne promets jamais de viralité ni un nombre garanti d'abonnés. N'encourage ni achat d'abonnés, ni bots, ni spam. Structure clairement tes réponses."},
  {role:"user",content:`Niche: ${niche}\nObjectif déclaré: ${goal}\nLivrable: ${kind}\nCrée une réponse pratique, personnalisée, directement utilisable.`}
 ],temperature:0.8,max_tokens:1100});
 return NextResponse.json({text:completion.choices[0]?.message?.content||"Aucune réponse générée."});
}