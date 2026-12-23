// Stands in for the supabase-js library in the accounts tests. Unlike
// fake-supabase.js, every query goes to a REAL Postgres (through the test
// server), run as the signed-in person, so the database's own rules decide
// what comes back - the same rules Supabase applies on the live site.
// Who is signed in comes from localStorage "test_who": an email for staff.
// A boy on his own is not signed in at all; his device holds only the key
// his PIN got it, and every call goes through the database functions.
// "test_pw", when it is there, is the password that person has set.
// "test_how", when it is there: his password was not made on this site, so
// his account has no mark of it, and this is how he signed in.
window.supabase = { createClient(url, key, opts) {
  // the client that only checks a password keeps no sign-in of its own
  const checks = !!(opts && opts.auth && opts.auth.persistSession === false);
  const pw = () => localStorage.getItem('test_pw');
  const how = () => localStorage.getItem('test_how');
  const who = () => localStorage.getItem('test_who') || '';
  const call = b => fetch('/__pg', { method: 'POST', body: JSON.stringify(Object.assign({ who: who() }, b)) })
    .then(r => r.json());
  const session = () => !who() ? null : who().startsWith('anon:')
    ? { user: { email: '', is_anonymous: true, user_metadata: {} } }
    : { user: { email: who(), user_metadata: { pw_set: !!pw() && !how() } },
        access_token: 'h.' + btoa(JSON.stringify({ amr: how() ? [{ method: how(), timestamp: 1 }] : [] })) + '.s' };
  return {
    auth: {
      getSession: async () => ({ data: { session: session() } }),
      signInWithPassword: async o => {
        if (pw() && o.password !== pw()) return { data: {}, error: { message: 'Invalid login credentials' } };
        if (!checks) localStorage.setItem('test_who', o.email);
        return { data: { session: session() }, error: null };
      },
      signInWithOtp: async o => { localStorage.setItem('test_mail', o.email); return { error: null }; },
      updateUser: async o => { if (o.password) localStorage.setItem('test_pw', o.password); return { error: null }; },
      signInAnonymously: async () => {
        localStorage.setItem('test_who', 'anon:' + crypto.randomUUID());
        return { data: { session: session() }, error: null };
      },
      signOut: async () => { if (!checks) localStorage.removeItem('test_who'); return {}; }
    },
    rpc: (name, args) => call({ op: 'rpc', name, args: args || {} }),
    from(table) {
      const q = { table, filters: [] };
      const b = {
        select(cols) { if (!q.op) q.op = 'select'; q.cols = cols; return b; },
        eq(k, v) { q.filters.push([k, v]); return b; },
        order(k) { q.order = k; return b; },
        insert(row) { q.op = 'insert'; q.row = row; return b; },
        update(row) { q.op = 'update'; q.row = row; return b; },
        upsert(row) { q.op = 'upsert'; q.row = row; return b; },
        delete() { q.op = 'delete'; return b; },
        async maybeSingle() { const r = await call(q); return { data: (r.data || [])[0] || null, error: r.error }; },
        then(ok, bad) { return call(q).then(ok, bad); }
      };
      return b;
    }
  };
} };
