/* Stands in for the claude.ai artifact runtime, so the same page runs as a
   plain website. Data lives in Supabase (table "docs", one row per document
   path); only signed-in tutors on the "tutors" list can read or write it.
   With no Supabase settings in config.js the page runs in local demo mode:
   everything is kept in this browser only. */
(function(){
  const cfg=window.SHORESH_CONFIG||{};
  const configured=!!(cfg.supabaseUrl&&cfg.supabaseAnonKey&&window.supabase);
  const sb=configured?window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey):null;
  const AUTH={configured:configured,client:sb,session:null,email:"",isTutor:!configured,ready:null};
  window.SHORESH_AUTH=AUTH;

  AUTH.ready=(async function(){
    if(!sb)return AUTH;
    try{
      const {data}=await sb.auth.getSession();
      AUTH.session=data&&data.session||null;
      AUTH.email=AUTH.session&&AUTH.session.user&&AUTH.session.user.email||"";
      if(AUTH.session){
        const r=await sb.rpc("shoresh_is_tutor");
        AUTH.isTutor=!r.error&&r.data===true;
      }
    }catch(e){}
    return AUTH;
  })();
  AUTH.google=!!cfg.googleSignIn;
  AUTH.signIn=async function(){
    if(!sb)return;
    await sb.auth.signInWithOAuth({provider:"google",
      options:{redirectTo:location.origin+location.pathname}});
  };
  /* tutors sign in with email + password; the link is for the first time or a
     forgotten password, after which they set one on the class page */
  AUTH.signInPw=async function(email,pw){
    if(!sb)return {error:{message:"not configured"}};
    return await sb.auth.signInWithPassword({email:email,password:pw});
  };
  AUTH.pwSet=function(){
    const u=AUTH.session&&AUTH.session.user;
    return !!(u&&u.user_metadata&&u.user_metadata.pw_set);
  };
  AUTH.setPassword=async function(pw){
    if(!sb)return {error:{message:"not configured"}};
    const r=await sb.auth.updateUser({password:pw,data:{pw_set:true}});
    if(!r.error){try{const {data}=await sb.auth.getSession();AUTH.session=data&&data.session||AUTH.session;}catch(e){}}
    return r;
  };
  AUTH.verifyPw=async function(pw){
    if(!sb||!AUTH.email)return false;
    const r=await sb.auth.signInWithPassword({email:AUTH.email,password:pw});
    return !r.error;
  };
  /* works with no extra set-up: Supabase e-mails a sign-in link */
  AUTH.emailLink=async function(email){
    if(!sb)return {error:{message:"not configured"}};
    return await sb.auth.signInWithOtp({email:email,
      options:{emailRedirectTo:location.origin+location.pathname,shouldCreateUser:true}});
  };
  AUTH.signOut=async function(){
    if(sb){try{await sb.auth.signOut();}catch(e){}}
    location.reload();
  };

  function snap(path,row){
    const id=path.split("/").pop();
    const data=row?row.data:undefined;
    return {id:id,exists:!!row,data:()=>data===undefined?undefined:JSON.parse(JSON.stringify(data)),
            metadata:{fromCache:false}};
  }
  function collOf(path){const p=path.split("/");p.pop();return p.join("/");}
  const db={
    collection(name){
      return {async get(){
        const {data,error}=await sb.from("shoresh_docs").select("path,data").eq("coll",name);
        if(error)throw error;
        return {docs:(data||[]).map(r=>snap(r.path,r)),metadata:{fromCache:false}};
      }};
    },
    doc(path){
      return {
        async get(){
          const {data,error}=await sb.from("shoresh_docs").select("path,data").eq("path",path).maybeSingle();
          if(error)throw error;
          return snap(path,data);
        },
        async set(obj){
          const {error}=await sb.from("shoresh_docs").upsert({path:path,coll:collOf(path),data:obj,
            updated_at:new Date().toISOString()});
          if(error)throw error;
        },
        async delete(){
          const {error}=await sb.from("shoresh_docs").delete().eq("path",path);
          if(error)throw error;
        }
      };
    }
  };
  const downloads={
    async save(o){
      const blob=o.data instanceof Blob?o.data:new Blob([o.data],{type:"text/html"});
      const a=document.createElement("a");a.href=URL.createObjectURL(blob);
      a.download=o.filename||"download";document.body.appendChild(a);a.click();
      setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1000);
    }
  };
  window.claude={
    async use(name){
      if(name==="db"){await AUTH.ready;return (sb&&AUTH.isTutor)?db:null;}
      if(name==="downloads")return downloads;
      return null;   /* Claude-only features (AI, dictation) are off on the website */
    }
  };
})();
