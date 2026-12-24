# שורש ובנין — Shoresh u'Binyan (website)

A Hebrew grammar learning app for young students: words of the Chumash colour-coded
by letter role, shoroshim, prefixes and suffixes, binyanim, drills, games and medals.

Originally built as a Claude artifact; this is the website version, with:

- **One front page**: "I'm a student" or "I'm staff".
- **Staff sign-in** (email and password, or an email link) through Supabase, the same for
  everybody; each one lands on his own page.
- **Who sees whom** is decided in the database: an *admin* sees every boy and
  manages staff, classes and tutors; a *principal* sees and manages the boys in the
  grades an admin gives him; a *teacher* sees the boys in his classes; a
  *tutor* sees the boys assigned to him.
- **Boys sign in on their own** by tapping their class and their name and typing a 4-number PIN,
  at school or at home, and stay signed in on that computer until they sign out.
  Admins, and a boy's own principal, teachers and tutors, see his PIN on the class page, to remind him.
- **The staff pages**: a class is one line for each boy, with his PIN and the level he has
  reached in every section (the test places him, and he earns the rest); tapping him opens
  everything about him. A teacher adds and removes his own students. Admins have two more
  pages, *Classes* and *Staff*, to make classes and to say who teaches, tutors, is a principal
  (and of which grades) or is an admin. A principal has the *Classes* page with his grades only.
- A boy can learn at his teacher's computer; going back from his page to the staff pages
  asks for the teacher's password.
- Progress is saved in Supabase, so it is the same on every computer.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page: its layout, and the list of files below in the order they load |
| `css/app.css` | How everything looks |
| `js/data/` | The word lists, shoroshim, binyanim, prefixes/endings, and the screen text in Yiddish and English |
| `js/app/` | The app, one file per part: `core.js` (saving, scoring), one file per tab, `staff.js` (the front page, signing in, and the staff pages), `rewards.js` (medals, sounds), `settings.js`, `guide.js`, `placement.js`, `report.js`, `render.js` (draws the screen; starts the app), and `keys.js` (the space bar presses Check / Next) |
| `js/games/` | One file per game |
| `chumash.json`, `teitch.json`, `teitch_en.json`, `wordkey.json` | Data the app loads |
| `shim.js` | Connects the app to Supabase (stands in for the Claude artifact runtime) |
| `config.js` | Your Supabase project address and public key |
| `supabase-schema.sql` | The database's first tables |
| `supabase-accounts.sql` | Classes, staff, tutors, and the rules for who may see which boy |
| `supabase-show-pins.sql` | For a site set up before PINs were shown on the class page: run once |
| `supabase-principals.sql` | For a site set up before there were principals: run once |

## Set-up (once)

1. **Supabase → SQL Editor → New query**: paste `supabase-schema.sql`, run it.
   Then add yourself as the first tutor:
   `insert into public.shoresh_tutors (email, name) values ('you@school.org', 'Your name');`
   Then, in a new query, paste `supabase-accounts.sql` and run it. Everyone on the
   tutor list becomes an admin; untick the ones who shouldn't be, on the Staff page.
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

## The files load in order

There is no build step: the site is the files exactly as they are. The `js` files are
plain scripts that share one set of names, loaded in the order `index.html` lists them.
A file may use anything from any file, but code that runs **the moment a file loads**
(not inside a function) may only use things from that file or earlier ones.

## Saving

Each save reads the stored record first and combines it with this computer's copy, so
a boy open on two computers (or in an old tab) never loses work from either. Answer
counts from both sides add up, high marks keep the higher value, and for anything else
a change made on only one side stands. See `mergeSaved` in `js/app/core.js`.

Every field of a learner that should be saved must be listed in `SAVE_KEYS` in the same
file. A field that isn't listed shows a warning in the browser console, and the tests fail.

## Automatic checks

After every push, GitHub opens the app in a browser and checks every tab and game,
saving, and saving from two computers (`tests/app.test.js`). It also starts a
throwaway database with both Supabase scripts loaded and checks who may see and
change which boy (`tests/db.test.js`), and does the same through the app itself, as
an admin, a teacher and a tutor (`tests/accounts.test.js`). It is free for a public
repository. Results are on the repository's **Actions** tab, and GitHub emails you if
a check fails. To run the checks on your own computer: `npm install`, then
`npx playwright install chromium`, then `npm test` (the database checks also need a
Postgres and `DATABASE_URL`; without one they are skipped).

## Proposed changes (switches)

New ideas can go into the code switched off, so they can be tried before
anyone sees them. `js/app/changes.js` lists each switch and what it does. A
switch is turned on for everyone by naming it in `config.js`:

    window.SHORESH_CONFIG = { ..., changes:["go","short"] }   // or "all"

With nothing listed, the site behaves exactly as before.
