import { headers } from "next/headers";
import Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase/admin";
export async function POST(req:Request){
 const body=await req.text();const sig=headers().get("stripe-signature");
 if(!sig)return new Response("Missing signature",{status:400});
 let event:Stripe.Event;try{event=stripe.webhooks.constructEvent(body,sig,process.env.STRIPE_WEBHOOK_SECRET!);}catch(e){return new Response("Invalid signature",{status:400});}
 if(event.type==="checkout.session.completed"){
  const session=event.data.object as Stripe.Checkout.Session;
  if(session.payment_status!=="paid"||!session.customer||!session.payment_intent)return new Response("Payment not completed",{status:200});
  const userId=session.metadata?.supabase_user_id;
  if(!userId)return new Response("Missing user metadata",{status:400});
  const pi=await stripe.paymentIntents.retrieve(session.payment_intent as string,{expand:["payment_method"]});
  const pm=pi.payment_method as Stripe.PaymentMethod;
  if(!pm?.id)return new Response("Payment method unavailable",{status:400});
  await stripe.customers.update(session.customer as string,{invoice_settings:{default_payment_method:pm.id}});
  const existing=await stripe.subscriptions.list({customer:session.customer as string,status:"all",limit:1});
  if(existing.data.length===0){
   const subscription=await stripe.subscriptions.create({
    customer:session.customer as string,items:[{price:process.env.STRIPE_MONTHLY_PRICE_ID!}],
    default_payment_method:pm.id,trial_end:Math.floor(Date.now()/1000)+7*24*60*60,
    metadata:{supabase_user_id:userId},
    payment_settings:{save_default_payment_method:"on_subscription"}
   });
   await supabaseAdmin.from("subscriptions").upsert({user_id:userId,stripe_customer_id:session.customer,stripe_subscription_id:subscription.id,status:subscription.status,current_period_end:new Date((subscription as any).current_period_end*1000).toISOString()},{onConflict:"user_id"});
  }
 }
 if(event.type==="customer.subscription.updated"||event.type==="customer.subscription.deleted"){
  const sub=event.data.object as Stripe.Subscription;const userId=sub.metadata?.supabase_user_id;
  if(userId)await supabaseAdmin.from("subscriptions").upsert({user_id:userId,stripe_customer_id:sub.customer as string,stripe_subscription_id:sub.id,status:sub.status,current_period_end:new Date((sub as any).current_period_end*1000).toISOString()},{onConflict:"user_id"});
 }
 return new Response("ok",{status:200});
}