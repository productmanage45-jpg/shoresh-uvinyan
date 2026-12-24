# Hershel

A new app for learning the language of Chumash, one road of 50 levels.
It stands by itself in this folder and shares nothing with the site around it except the word data it was built from.

- `index.html` opens the app. No build step, no database; a boy's progress stays in his own browser (`localStorage`, key `hershel`).
- `js/core.js`: the parts of the road (`UNITS`), the rules (`RULE`: 80% passes, four right in a row is known), progress, streak.
- `js/make.js`: makes the questions. `js/lesson.js`: shows them. `js/home.js`: road, practice, games, the boy's page.
- `js/art.js`: Hershel, the rock and the scenery, all drawn in code.
- `js/content.js` and `js/icons.js` are generated. Change the files in `src/` and run
  `python3 -I src/build.py path/to/fluent-emoji-flat/icons.json` (npm package `@iconify-json/fluent-emoji-flat`, MIT).
- Fonts: Fredoka (OFL) and Taamey Frank CLM (GPL with font exception).
