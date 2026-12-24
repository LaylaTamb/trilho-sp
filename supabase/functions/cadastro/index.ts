import {createClient} from "npm:@supabase/supabase-js@2.121.0"
Deno.serve(async request=>{
 const fail=()=>Response.json({ok:false},{status:400})
 if(request.method!=="POST")return fail()
 try{
 const {username,password,display_name}=await request.json()
 if(typeof username!=="string"||!/^[a-z0-9_]{3,24}$/.test(username)||typeof password!=="string"||password.length<8||new TextEncoder().encode(password).length>72||typeof display_name!=="string"||display_name.length>48)return fail()
 const client=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}})
 const {error}=await client.auth.admin.createUser({email:username+"@internal.invalid",password,email_confirm:true,user_metadata:{display_name:display_name.trim()||username}})
 return error?fail():Response.json({ok:true})
 }catch{return fail()}
})
