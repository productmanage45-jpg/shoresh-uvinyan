/* Stands in for the claude.ai artifact runtime, so the same page runs as a
   plain website. Data lives in Supabase (table "shoresh_docs", one row per
   document path). Who may read or write which boy is decided in the database
   (supabase-accounts.sql): admins see everyone, a principal
   his grades, a teacher his classes, a tutor the boys assigned to him.
   With no Supabase settings in config.js the page runs in local demo mode:
   everything is kept in this browser only. */
(function(){
  const cfg=window.SHORESH_CONFIG||{};
  const configured=!!(cfg.supabaseUrl&&cfg.supabaseAnonKey&&window.supabase);
  /* Read before Supabase tidies the address: did he just come in from an
     emailed sign-in link (first time, or a forgotten password)? Then the
     first and only thing he may do is choose a new password. A link that
     has run out says so here too. */
  const urlBits=String(location.hash||"")+"&"+String(location.search||"");
  const viaLink=/(^|[#&?])(type=(magiclink|recovery|signup|invite)|code=)/.test(urlBits);
  const linkErr=(/[#&?]error_code=([a-z_]+)/.exec(urlBits)||[])[1]||"";
  const PWM="shoresh_pwmust";
  const sb=configured?window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey):null;
  const AUTH={configured:configured,client:sb,session:null,email:"",isTutor:!configured,ready:null};
  window.SHORESH_AUTH=AUTH;
  /* a boy signed in on his own: his device keeps the key the database gave
     it (shoresh_student_login). It opens his own work and nothing else. */
  const SK="shoresh_stu_key";
  const stuKey=()=>{try{return localStorage.getItem(SK)||"";}catch(e){return "";}};
  const setStuKey=k=>{try{k?localStorage.setItem(SK,k):localStorage.removeItem(SK);}catch(e){}};

  AUTH.linkErr=linkErr;
  AUTH.pwMust=false;
  AUTH.ready=(async function(){
    if(!sb)return AUTH;
    try{
      if(stuKey()){
        const w=await sb.rpc("shoresh_stu_whoami",{k:stuKey()});
        if(!w.error&&w.data&&w.data.student){
          AUTH.accounts=true;AUTH.student=w.data.student;return AUTH;
        }
        if(!w.error)setStuKey("");   /* signed out elsewhere, or removed */
        else{AUTH.accounts=true;AUTH.student="?";return AUTH;}   /* offline: loading fails, he is asked to try again */
      }
      const {data}=await sb.auth.getSession();
      AUTH.session=data&&data.session||null;
      AUTH.email=AUTH.session&&AUTH.session.user&&AUTH.session.user.email||"";
      /* nobody signed in: still find out whether the database has accounts,
         so the first screen can offer the boys their own sign-in */
      if(!AUTH.session){
        try{const w=await sb.rpc("shoresh_whoami");
          if(!w.error&&w.data&&typeof w.data==="object")AUTH.accounts=true;
          /* only a database that says it has no such function has no accounts;
             one that could not be reached may well have them */
          else if(w.error&&(w.error.code==="PGRST202"||/could not find the function/i.test(w.error.message||"")))AUTH.noAccounts=true;}catch(e){}
      }
      if(AUTH.session){
        /* came in by link: held to the new-password screen until he saves
           one - also after a reload, so it cannot be skipped */
        try{
          if(viaLink)localStorage.setItem(PWM,AUTH.email);
          AUTH.pwMust=localStorage.getItem(PWM)===AUTH.email;
        }catch(e){AUTH.pwMust=viaLink;}
        const r=await sb.rpc("shoresh_is_tutor");
        AUTH.isTutor=!r.error&&r.data===true;
        /* Accounts (supabase-accounts.sql): who is an admin, and whether the
           database has classes at all. Until that script has been run the
           call fails, and the page carries on exactly as it did before. */
        try{
          const w=await sb.rpc("shoresh_whoami");
          if(!w.error&&w.data&&typeof w.data==="object"){
            AUTH.accounts=true;AUTH.isAdmin=w.data.admin===true;AUTH.isTeacher=w.data.teacher===true;
          }
        }catch(e){}
      }
    }catch(e){}
    return AUTH;
  })();
  AUTH.accounts=false;AUTH.isAdmin=false;AUTH.isTeacher=false;AUTH.student=null;

  /* ---------- a boy's own sign-in ---------- */
  /* the whole school - classes and the boys in each - for him to find his
     grade, his class and his name. No code needed. */
  AUTH.school=async function(){
    if(!sb)return {data:[],error:null};
    try{const r=await sb.rpc("shoresh_school");
      return {data:r.data||[],error:r.error||null};}catch(e){return {data:[],error:e};}
  };
  /* the names in a class, for him to tap his own; [] if the code is wrong */
  AUTH.classNames=async function(code){
    if(!sb)return {data:[],error:null};
    try{const r=await sb.rpc("shoresh_class_names",{class_code:String(code||"")});
      return {data:r.data||[],error:r.error||null};}catch(e){return {data:[],error:e};}
  };
  /* answers {ok:true} or {ok:false, why:"wrong"|"nopin"|"nostudent"|...}.
     He stays signed in on this computer until he signs out. */
  AUTH.studentLogin=async function(code,sid,pin){
    if(!sb)return {ok:false,why:"error"};
    try{
      const r=await sb.rpc("shoresh_student_login",{class_code:code?String(code):null,sid:sid,pin:String(pin||"")});
      if(r.error||!r.data)return {ok:false,why:"error"};
      if(!r.data.ok||!r.data.key)return r.data.ok?{ok:false,why:"error"}:r.data;
      /* a teacher left signed in on this computer is signed out here */
      if(AUTH.session){try{await sb.auth.signOut({scope:"local"});}catch(e){}}
      setStuKey(r.data.key);AUTH.student=r.data.student;
      return {ok:true};
    }catch(e){return {ok:false,why:"error"};}
  };
  AUTH.studentLogout=async function(){
    if(sb&&stuKey()){try{await sb.rpc("shoresh_student_logout",{k:stuKey()});}catch(e){}}
    setStuKey("");
    location.reload();
  };
  /* a teacher or tutor sets a boy's PIN (4 digits), or clears it with null */
  /* ...or lets him try again now, after 5 wrong tries locked it */
  AUTH.unlockPin=async function(sid){
    if(!sb)return {error:{message:"not configured"}};
    try{const r=await sb.rpc("shoresh_unlock_pin",{sid:sid});return {error:r.error||null};}
    catch(e){return {error:e};}
  };
  AUTH.setPin=async function(sid,pin){
    if(!sb)return {error:{message:"not configured"}};
    try{const r=await sb.rpc("shoresh_set_pin",{sid:sid,pin:pin});return {error:r.error||null};}
    catch(e){return {error:e};}
  };

  /* ---------- classes, staff and who sees which boy ----------
     The database decides what each person may see and change; these only
     ask. Every call answers {data} or {error}. */
  const T=(t)=>sb.from(t);
  const lc=e=>String(e||"").trim().toLowerCase();
  const res=async p=>{try{const r=await p;return {data:r.data,error:r.error||null};}
    catch(e){return {data:null,error:e};}};
  AUTH.acct={
    staff:()=>res(T("shoresh_staff").select("email,name,is_admin,is_tutor").order("email")),
    /* role: {admin:true} or {tutor:true} for who he is being added as */
    addStaff:(email,name,role)=>res(T("shoresh_staff").insert({email:lc(email),name:name||null,
      is_admin:!!(role===true||(role&&role.admin)),is_tutor:!!(role&&role.tutor)})),
    setAdmin:(email,on)=>res(T("shoresh_staff").update({is_admin:!!on}).eq("email",lc(email))),
    setTutorRole:(email,on)=>res(T("shoresh_staff").update({is_tutor:!!on}).eq("email",lc(email))),
    renameStaff:(email,name)=>res(T("shoresh_staff").update({name:name||null}).eq("email",lc(email))),
    /* his classes and his boys follow the new email by themselves */
    changeEmail:(was,email)=>res(T("shoresh_staff").update({email:lc(email)}).eq("email",lc(was))),
    removeStaff:email=>res(T("shoresh_staff").delete().eq("email",lc(email))),
    classes:()=>res(T("shoresh_classes").select("id,name,code").order("name")),
    addClass:name=>res(T("shoresh_classes").insert({name:name})),
    renameClass:(id,name)=>res(T("shoresh_classes").update({name:name}).eq("id",id)),
    removeClass:id=>res(T("shoresh_classes").delete().eq("id",id)),
    /* a class's teachers: a name, and an email once it is known */
    classTeachers:()=>res(T("shoresh_class_teachers").select("id,class_id,name,email")),
    addTeacher:(cid,name,email)=>res(T("shoresh_class_teachers").insert({class_id:cid,name:name||null,email:email?lc(email):null})),
    editTeacher:(id,name,email)=>res(T("shoresh_class_teachers").update({name:name||null,email:email?lc(email):null}).eq("id",id)),
    removeTeacher:id=>res(T("shoresh_class_teachers").delete().eq("id",id)),
    /* a boy on his own sees only himself */
    students:()=>AUTH.student?Promise.resolve({data:[{id:AUTH.student}],error:null})
      :(async()=>{
        const cols="id,name,class_id,has_pin,pin_locked_until";
        const r=await res(T("shoresh_students").select(cols+",pin_shown").order("name"));
        /* a database without the pin_shown column yet (supabase-show-pins.sql
           not run): the class list still loads, without the PINs */
        return r.error?res(T("shoresh_students").select(cols).order("name")):r;})(),
    addStudent:(id,name,cid)=>res(T("shoresh_students").insert({id:id,name:name,class_id:cid})),
    moveStudent:(id,cid)=>res(T("shoresh_students").update({class_id:cid}).eq("id",id)),
    renameStudent:(id,name)=>res(T("shoresh_students").update({name:name}).eq("id",id)),
    removeStudent:id=>res(T("shoresh_students").delete().eq("id",id)),
    /* principals: one row for each grade a person is principal of. gone is
       true when the database has no such list yet (supabase-principals.sql not
       run): the staff pages then work as before, without principals */
    principals:async()=>{const r=await res(T("shoresh_principals").select("email,grade"));
      return r.error&&(/^(PGRST205|42P01)$/.test(r.error.code||"")||/could not find the table|does not exist/i.test(r.error.message||""))
        ?{data:[],error:null,gone:true}:r;},
    setGrade:(email,g,on)=>on
      ?res(T("shoresh_principals").insert({email:lc(email),grade:g}))
      :res(T("shoresh_principals").delete().eq("email",lc(email)).eq("grade",g)),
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
    const r=await sb.auth.signInWithPassword({email:email,password:pw});
    /* signing in with a password means he knows it: no forced change */
    if(!r.error){try{localStorage.removeItem(PWM);}catch(e){}}
    return r;
  };
  AUTH.pwSet=function(){
    const u=AUTH.session&&AUTH.session.user;
    return !!(u&&u.user_metadata&&u.user_metadata.pw_set)||cameByPw();
  };
  /* pw_set is only written when a password is saved on this site. One made
     before that, or in Supabase itself, has no such mark - but the sign-in
     says how he came in ("amr" in its token), and whoever came in with a
     password has one. */
  function cameByPw(){
    try{
      const b=AUTH.session.access_token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/");
      return (JSON.parse(atob(b)).amr||[]).some(m=>(m&&m.method||m)==="password");
    }catch(e){return false;}
  }
  AUTH.setPassword=async function(pw){
    if(!sb)return {error:{message:"not configured"}};
    const r=await sb.auth.updateUser({password:pw,data:{pw_set:true}});
    if(!r.error){
      try{localStorage.removeItem(PWM);}catch(e){}
      AUTH.pwMust=false;
      try{const {data}=await sb.auth.getSession();AUTH.session=data&&data.session||AUTH.session;}catch(e){}}
    return r;
  };
  /* Checks a password WITHOUT touching his sign-in. It used to ask the main
     client, and a failed sign-in there throws the current one away - one
     wrong try at "type your password" signed him out of everything. A
     separate client that keeps nothing does the asking now. */
  let vc=null;
  AUTH.verifyPw=async function(pw){
    if(!sb||!AUTH.email)return false;
    try{
      if(!vc)vc=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey,
        {auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:"shoresh_pwcheck"}});
      const r=await vc.auth.signInWithPassword({email:AUTH.email,password:pw});
      if(!r.error){try{await vc.auth.signOut({scope:"local"});}catch(e){}}
      return !r.error;
    }catch(e){return false;}
  };
  /* his own account: the name shown for him */
  AUTH.myName=async function(){
    if(!sb||!AUTH.email)return "";
    try{const r=await sb.from("shoresh_staff").select("name").eq("email",AUTH.email.toLowerCase()).maybeSingle();
      return r.data&&r.data.name||"";}catch(e){return "";}
  };
  AUTH.setMyName=async function(n){
    if(!sb)return {error:{message:"not configured"}};
    try{const r=await sb.rpc("shoresh_set_my_name",{n:n});return {error:r.error||null};}
    catch(e){return {error:e};}
  };
  /* a boy changes his own PIN: {ok:true} or {ok:false, why, left|minutes} */
  AUTH.stuSetPin=async function(oldPin,newPin){
    if(!sb||!stuKey())return {ok:false,why:"error"};
    try{const r=await sb.rpc("shoresh_stu_set_pin",{k:stuKey(),old_pin:String(oldPin||""),new_pin:String(newPin||"")});
      if(r.error||!r.data)return {ok:false,why:"error"};return r.data;}
    catch(e){return {ok:false,why:"error"};}
  };
  /* works with no extra set-up: Supabase e-mails a sign-in link */
  AUTH.emailLink=async function(email){
    if(!sb)return {error:{message:"not configured"}};
    return await sb.auth.signInWithOtp({email:email,
      options:{emailRedirectTo:location.origin+location.pathname,shouldCreateUser:true}});
  };
  AUTH.signOut=async function(){
    try{localStorage.removeItem(PWM);}catch(e){}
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
  /* the same, for a boy on his own: everything goes through his key */
  const stuCall=async(fn,args)=>{
    const r=await sb.rpc(fn,Object.assign({k:stuKey()},args));
    if(r.error)throw r.error;return r.data;
  };
  const stuDb={
    collection(name){
      return {async get(){
        const rows=await stuCall("shoresh_stu_list",{coll:name});
        return {docs:(rows||[]).map(r=>snap(r.path,r)),metadata:{fromCache:false}};
      }};
    },
    doc(path){
      return {
        async get(){const d=await stuCall("shoresh_stu_get",{p:path});
          return snap(path,d===null||d===undefined?null:{data:d});},
        async set(obj){await stuCall("shoresh_stu_set",{p:path,d:obj});},
        async delete(){throw new Error("not allowed");}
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
      if(name==="db"){await AUTH.ready;
        if(sb&&AUTH.student)return stuDb;
        return (sb&&AUTH.isTutor)?db:null;}
      if(name==="downloads")return downloads;
      return null;   /* Claude-only features (AI, dictation) are off on the website */
    }
  };
})();
