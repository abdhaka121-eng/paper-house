import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:cors});
serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return json({error:"Invalid login"},405);
 try{
  const {phone,password}=await req.json();
  const normalized=String(phone??"").replace(/[\\s()-]/g,"");
  if(!/^\\+8801[3-9]\\d{8}$/.test(normalized)||typeof password!=="string"||!password)return json({error:"Invalid login"},400);
  const url=Deno.env.get("SUPABASE_URL")!,serviceKey=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,anonKey=Deno.env.get("SUPABASE_ANON_KEY")!;
  const lookup=await fetch(`${url}/rest/v1/customer_profiles?phone=eq.${encodeURIComponent(normalized)}&select=email&limit=1`,{headers:{apikey:serviceKey,Authorization:`Bearer ${serviceKey}`}});
  if(!lookup.ok)return json({error:"Invalid login"},401);
  const rows=await lookup.json(),email=rows?.[0]?.email;
  if(!email)return json({error:"Invalid login"},401);
  const auth=await fetch(`${url}/auth/v1/token?grant_type=password`,{method:"POST",headers:{"Content-Type":"application/json",apikey:anonKey},body:JSON.stringify({email,password})});
  const session=await auth.json();
  if(!auth.ok||!session.access_token)return json({error:"Invalid login"},401);
  return json({access_token:session.access_token,refresh_token:session.refresh_token});
 }catch{return json({error:"Invalid login"},400)}
});
