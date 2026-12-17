// Stands in for the supabase-js library during tests: just enough of it for
// shim.js, signed in as a tutor, with the table kept on the test server.
window.supabase = { createClient() {
  const call = (p, b) => fetch('/__db/' + p, { method: 'POST', body: JSON.stringify(b || {}) }).then(r => r.json());
  const session = { user: { email: 'tutor@example.org', user_metadata: { pw_set: true } } };
  return {
    auth: {
      getSession: async () => ({ data: { session } }),
      signInWithPassword: async () => ({ data: { session }, error: null }),
      updateUser: async () => ({ error: null }),
      signOut: async () => ({})
    },
    rpc: async () => ({ data: true }),
    from() {
      return {
        select() {
          const f = {};
          const q = {
            eq(k, v) { f[k] = v; return q; },
            async maybeSingle() { return { data: await call('get', { path: f.path }), error: null }; },
            then(ok, bad) { return call('coll', { coll: f.coll }).then(d => ({ data: d, error: null })).then(ok, bad); }
          };
          return q;
        },
        async upsert(row) { await call('put', row); return { error: null }; },
        delete() { return { async eq(k, v) { await call('del', { path: v }); return { error: null }; } }; }
      };
    }
  };
} };
