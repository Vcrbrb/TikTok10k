import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe";
export async function POST(){
 try{
  const supabase=createClient();const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.redirect(new URL("/login",process.env.NEXT_PUBLIC_APP_URL!),303);
  if(!process.env.STRIPE_MONTHLY_PRICE_ID)throw new Error("STRIPE_MONTHLY_PRICE_ID manquant.");
  const session=await stripe.checkout.sessions.create({
   mode:"payment",customer_email:user.email,customer_creation:"always",
   line_items:[{price_data:{currency:"eur",unit_amount:100,product_data:{name:"TikTok10K — accès de lancement 7 jours"}},quantity:1}],
   payment_intent_data:{setup_future_usage:"off_session",metadata:{supabase_user_id:user.id}},
   metadata:{supabase_user_id:user.id,offer:"1eur-7days-then-20eur-month"},
   success_url:`${process.env.NEXT_PUBLIC_APP_URL}/dashboard?payment=success`,
   cancel_url:`${process.env.NEXT_PUBLIC_APP_URL}/dashboard?payment=cancelled`
  });
  return NextResponse.redirect(session.url!,303);
 }catch(e){console.error(e);return NextResponse.json({error:"Impossible de créer la session de paiement."},{status:500});}
}