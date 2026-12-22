/* Supabase project (Project Settings > API). The anon key is meant to be
   public; the tables are protected by row-level security (supabase-schema.sql). */
window.SHORESH_CONFIG={
  supabaseUrl:"https://jdbetusvkpewmockmbds.supabase.co",
  supabaseAnonKey:"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpkYmV0dXN2a3Bld21vY2ttYmRzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU1NTEzMDIsImV4cCI6MjExMTEyNzMwMn0.swXpt8L7hd7_YWFGRXN8aNFoH366_M_GkmFUoXQ8k78",
  /* true once Google is switched on in Supabase (Authentication > Providers) */
  googleSignIn:false,
  /* proposed changes switched on for everyone (see js/app/changes.js) */
  changes:["tabs","hero"]
};
