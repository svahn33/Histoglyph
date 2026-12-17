# Histoglyph — Daily Life & Death Map

Serve the repository root as static files. No build, scheduled job, API key,
environment variables or database are needed for play. Run locally with
`python3 -m http.server 8000` and open http://localhost:8000/.
Run `node --test tools/daily.test.mjs` with Node 24.

## Deployment

Deploy the root with the existing static host. Preserve _redirects or configure
equivalent redirects for old game URLs. Revalidate index.html, js/ and data/
on deploy. For a minimal public deployment include only index.html, about.html,
editorial.html, privacy.html, how-it-works.html, styles.css, atlas.css, assets/, js/game.js,
js/daily.js, js/archive.js, js/offline-world-map.js, data/facts.js, data/people.js, _redirects, robots.txt,
ads.txt and sitemap.xml. Revert to 423d960 to restore the previous client.

## Daily rules

The device clock determines the Europe/Stockholm date. Each person has a manually estimated recognition level for a broad Western
audience, independent of birthplace or historical importance. Edit
`data/difficulty.json` by stable person ID before regenerating the catalog.
Assign a level to any new ID. Levels run from 1 (widely recognized) to 5
(specialist). Each day draws one level 1, two level 2 and one level 3.
The last round cycles through levels 3, 4, 3, 5, 3. Each level rotates
independently, so familiar faces repeat after about 51–53 days.
Keep the same
catalog across clients. Changing the catalog changes the schedule, so release
updates at a date boundary. Answers are public and scoring is casual.
Browser localStorage (histoglyph.daily.v1) holds completed rounds and hints.
Finishing five rounds counts toward the streak. No cross-device synchronization.

## Data and legacy administration

The daily snapshot combines World History, starter, presidents, WWI and WWII
imports with the public Supabase get_homepage_featured_person function.
1,208 matched records were reconciled into 1,202 people and 94 original WebP
portraits. Public fields include dates, place names, coordinates and credits.
Occupations and answers come from the earlier catalogs. This is not a full
admin backup. Do not overwrite the merged snapshot with tools/catalog.py,
which builds only a base CSV catalog.

Run `node tools/profiles.mjs ../new-snapshot` from the repository root to
stage public records and images for review in a fresh directory. Supply
extra.json keyed by additional display names there to include alternate
spellings. Reconcile aliases, credits and dates before publishing changes.
The game itself makes no Supabase requests.

V61 used Supabase Postgres RPCs for sessions, hints, guesses and results.
Free projects can pause after a week of inactivity. Check project status and
billing in the Supabase dashboard to confirm. The legacy admin and SQL files
remain available for maintenance. Only those tools need supabase-config.js
(project URL and publishable key, never a service role key). Admin edits require
a new catalog export to affect play. Existing SQL sessions remain untouched.
See https://supabase.com/pricing for current terms.

## Daily scoring and archive

Five correct answers without help earn 500 points. Each hint costs 25 points
on that person. Older Boolean hint flags count as one hint. Practice uses
histoglyph.practice.v1 and never changes daily streaks. The archive covers
today and the prior 34 Stockholm dates. Accuracy groups use birth year.
All 1,202 people have a role and short biographical note in data/facts.js.
The first 155 were written for levels 1 and 2. Additional notes use structured
Wikidata statements (CC0), with source links on the answer cards. The Te
Weherua account uses Te Ara. Historical depictions may be later interpretations.
The 1,114 local illustrations include 94 Supabase images and Wikimedia Commons
files with source, credit and licence information in data/people.js. Preserve
these credits and links on redistribution. No live image API is used.
Run node --test tools/daily.test.mjs after catalog changes.
