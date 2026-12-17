/* Stands in for the claude.ai artifact runtime, so the same page runs as a
   plain website. Data lives in Supabase (table "shoresh_docs", one row per
   document path). Who may read or write which boy is decided in the database
   (supabase-accounts.sql): admins see everyone, a teacher his classes, a
   tutor the boys assigned to him.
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
        /* Accounts (supabase-accounts.sql): who is an admin, and whether the
           database has classes at all. Until that script has been run the
           call fails, and the page carries on exactly as it did before. */
        try{
          const w=await sb.rpc("shoresh_whoami");
          if(!w.error&&w.data&&typeof w.data==="object"){
            AUTH.accounts=true;AUTH.isAdmin=w.data.admin===true;
          }
        }catch(e){}
      }
    }catch(e){}
    return AUTH;
  })();
  AUTH.accounts=false;AUTH.isAdmin=false;

  /* ---------- classes, staff and who sees which boy ----------
     The database decides what each person may see and change; these only
     ask. Every call answers {data} or {error}. */
  const T=(t)=>sb.from(t);
  const lc=e=>String(e||"").trim().toLowerCase();
  const res=async p=>{try{const r=await p;return {data:r.data,error:r.error||null};}
    catch(e){return {data:null,error:e};}};
  AUTH.acct={
    staff:()=>res(T("shoresh_staff").select("email,name,is_admin").order("email")),
    addStaff:(email,name,admin)=>res(T("shoresh_staff").insert({email:lc(email),name:name||null,is_admin:!!admin})),
    setAdmin:(email,on)=>res(T("shoresh_staff").update({is_admin:!!on}).eq("email",lc(email))),
    removeStaff:email=>res(T("shoresh_staff").delete().eq("email",lc(email))),
    classes:()=>res(T("shoresh_classes").select("id,name,code").order("name")),
    addClass:name=>res(T("shoresh_classes").insert({name:name})),
    renameClass:(id,name)=>res(T("shoresh_classes").update({name:name}).eq("id",id)),
    removeClass:id=>res(T("shoresh_classes").delete().eq("id",id)),
    classTeachers:()=>res(T("shoresh_class_teachers").select("class_id,email")),
    setTeacher:(cid,email,on)=>on
      ?res(T("shoresh_class_teachers").insert({class_id:cid,email:lc(email)}))
      :res(T("shoresh_class_teachers").delete().eq("class_id",cid).eq("email",lc(email))),
    students:()=>res(T("shoresh_students").select("id,name,class_id,has_pin").order("name")),
    addStudent:(id,name,cid)=>res(T("shoresh_students").insert({id:id,name:name,class_id:cid})),
    moveStudent:(id,cid)=>res(T("shoresh_students").update({class_id:cid}).eq("id",id)),
    removeStudent:id=>res(T("shoresh_students").delete().eq("id",id)),
    tutors:()=>res(T("shoresh_student_tutors").select("student_id,email")),
    setTutor:(sid,email,on)=>on
      ?res(T("shoresh_student_tutors").insert({student_id:sid,email:lc(email)}))
      :res(T("shoresh_student_tutors").delete().eq("student_id",sid).eq("email",lc(email)))
  };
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
