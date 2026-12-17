# Histoglyph — Daily Life & Death Map

Serve the repository root as static files. No build, scheduled job, API key,
environment variables or database are needed for play. Run locally with
`python3 -m http.server 8000` and open http://localhost:8000/.
Run `node --test tools/daily.test.mjs` with Node 24.

## Deployment

Deploy the root with the existing static host. Preserve _redirects or configure
equivalent redirects for old game URLs. Revalidate index.html, js/ and data/
on deploy. For a minimal public deployment include only index.html, about.html,
editorial.html, privacy.html, how-it-works.html, styles.css, assets/, js/game.js,
js/daily.js, js/offline-world-map.js, data/people.js, _redirects, robots.txt,
ads.txt and sitemap.xml. Revert to 423d960 to restore the previous client.

## Daily rules

The device clock determines the Europe/Stockholm date. Each person has a manually estimated recognition level for a broad Western
audience, independent of birthplace or historical importance. Edit
`data/difficulty.json` by stable person ID before regenerating the catalog.
Assign a level to any new ID. Levels run from 1 (widely recognized) to 5
(specialist). Each day draws one level 1, two level 2 and one level 3.
The last round cycles through levels 3, 4, 3, 5, 3. Each level rotates
independently, so familiar faces repeat after about 46–49 days.
Keep the same
catalog across clients. Changing the catalog changes the schedule, so release
updates at a date boundary. Answers are public and scoring is casual.
Browser localStorage (histoglyph.daily.v1) holds completed rounds and hints.
Finishing five rounds counts toward the streak. No cross-device synchronization.

## Data and legacy administration

The bundled snapshot comes from Histoglyph world-history-1000 CSVs (places
matched to Wikidata, some approximate). It is not a live Supabase export.
Regenerate from compatible exports at the repository root with
`python3 tools/catalog.py persons.csv places.csv`. Review the diff before
deployment. Only published people are included. Portraits are omitted.

V61 used Supabase Postgres RPCs for sessions, hints, guesses and results.
Free projects can pause after a week of inactivity. Check project status and
billing in the Supabase dashboard to confirm. The legacy admin and SQL files
remain available for maintenance. Only those tools need supabase-config.js
(project URL and publishable key, never a service role key). Admin edits require
a new catalog export to affect play. Existing SQL sessions remain untouched.
See https://supabase.com/pricing for current terms.
