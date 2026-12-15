# שורש ובנין — Shoresh u'Binyan (website)

A Hebrew grammar learning app for young students: words of the Chumash colour-coded
by letter role, shoroshim, prefixes and suffixes, binyanim, drills, games and medals.

Originally built as a Claude artifact; this is the website version, with:

- **Tutor sign-in** (email link, optionally Google) through Supabase.
- The tutor picks the student from the class list; students have no password.
- **The class** screen: add / remove students, set each one's starting level for
  words and for shoroshim, add other tutors.
- Progress is saved in Supabase, so it is the same on every computer.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole app |
| `chumash.json`, `teitch.json`, `teitch_en.json` | Data the app loads |
| `shim.js` | Connects the app to Supabase (stands in for the Claude artifact runtime) |
| `config.js` | Your Supabase project address and public key |
| `supabase-schema.sql` | The database tables and security rules |

## Set-up (once)

1. **Supabase → SQL Editor → New query**: paste `supabase-schema.sql`, run it.
   Then add yourself as the first tutor:
   `insert into public.shoresh_tutors (email, name) values ('you@school.org', 'Your name');`
2. **Supabase → Project Settings → API**: copy the *Project URL* and the *anon public* key
   into `config.js`.
3. **Supabase → Authentication → URL Configuration**: set *Site URL* to the website's
   address (e.g. `https://<user>.github.io/shoresh-uvinyan/`) and add the same address under
   *Redirect URLs*.
4. Optional, Google sign-in: switch on Google under *Authentication → Providers*
   (it needs a Google Cloud OAuth client), then set `googleSignIn: true` in `config.js`.

With `config.js` left empty the site runs in **demo mode**: everything works and is saved
in that browser only.

## Not on the website

The AI-written parts of the Claude artifact (Claude-generated hints) and dictation need the
Claude runtime and are switched off here; the rest of the app works the same.
