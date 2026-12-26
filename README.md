# Histoglyph — Daily Life & Death Map

Serve the repository root as static files. No build, scheduled job, API key,
environment variables or database are needed for play. Run locally with
`python3 -m http.server 8000` and open http://localhost:8000/.
Run `node --test tools/*.test.mjs` with Node 24.

## Deployment

Deploy the root with the existing static host. Preserve _redirects or configure
equivalent redirects for old game URLs. Revalidate index.html, js/ and data/
on deploy. Include all public HTML and CSS files, assets/, js/, data/, _redirects, robots.txt,
ads.txt and sitemap.xml. The hosting provider redirects .html URLs to clean URLs.

## Advertising
The account meta tag and ads.txt identify the publisher for AdSense review.
No ad requests are enabled. Verify the domain, request review, configure and test a
certified CMP, update the privacy notice and check image rights before enabling ads.
Keep ads away from game controls, dialogs and navigation.

## Daily rules

The device clock determines the local date at midnight, including daylight saving changes. Each person has a manually estimated recognition level for a broad Western
audience, independent of birthplace or historical importance. Edit
`data/difficulty.json` by stable person ID before regenerating the catalog.
Assign a level to any new ID. Levels run from 1 (widely recognized) to 5
(specialist). From 19 December 2026, js/eras.js assigns ranks for history players.
Daily and Reverse rounds exclude modern screen and music performers listed
in js/daily-exclusions.js. Training, categories and weekly themes remain open.
Standard rounds cover one birth before 1500, one in 1500–1799, two in
1800–1899 and one since 1900. Archive dates retain their original selection.
Reverse uses difficulty=easy, medium or hard and defaults to Easy.
Each date and difficulty has the same lineup for all players.
Keep the same
catalog across clients. Changing the catalog changes the schedule, so release
updates at a date boundary. Answers are public and scoring is casual.
Browser storage separates results and hints by level under histoglyph.daily.v3.<level>. Older v1 scores are available on the selection screen.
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

Five correct answers without help earn 500 points. Each text hint costs 25 points
on that person. Older Boolean hint flags count as one hint. Practice uses
histoglyph.practice.v2.<level> and never changes daily streaks. The archive covers
today and the prior 34 local dates. Accuracy groups use birth year.
All 1,789 people have a role and short biographical note in data/facts.js.
The first 155 were written for levels 1 and 2. Additional notes use structured
Wikidata statements (CC0), with source links on the answer cards. The Te
Weherua account uses Te Ara. Historical depictions may be later interpretations.
The 1,654 local illustrations include 94 Supabase images and Wikimedia Commons
files with source, credit and licence information in data/people.js. Preserve
these credits and links on redistribution. No live image API is used.
Run node --test tools/*.test.mjs after catalog changes.

## December 2026 expansion

From 18 December (local time), Easy has 329 people and Medium has 529.
The new group of 502 people is marked with its introduction date in the catalog.
Within each rank the new group plays first, followed by the old lineup at its
next scheduled position. Earlier dates retain the old daily schedule. Minimum
repeat intervals are 65 days on Easy and 105 on Medium. Hard is unchanged.
The additional entries use Wikidata place coordinates, roles and biographical
facts, with locally stored Wikimedia Commons illustrations and source links.

## Weekly themes and personal bests

Weekly opens a ten-question journey at ?level=weekly. Each edition follows a
named traveller and includes an opening story. Unscheduled weeks rotate the
three original journeys. A repeat gets a new Monday key and separate score.

Use /journey-studio.html to edit a local draft in Swedish. Click map stops,
select question formats, preview and download JSON. The editor cannot publish.
To add an approved draft, place it in data/guest-journeys.js as an entry keyed
by its local Monday (YYYY-MM-DD) inside the exported object. Run the tests and
publish with the rest of the site. Check image rights and sources first.
Do not reorder an active edition. Answers are saved in histoglyph.quiz.v1 by
local Monday. Each correct answer gives 50 points. Older weekly
results in histoglyph.weekly.v1 remain separate from the ten-question quiz. The legacy person selection in
js/weekly.js is retained for compatibility with existing Reverse lineups.

## Reverse, connections and portraits

Reverse uses histoglyph.reverse.v2.<level> by local date. Each of five scores averages
two great-circle distance scores. Themed Reverse selections run every third
day. A shared-lifetime question can also appear on eligible days. Store the
single answer on the final result without changing the score.
Portrait stages cost 25/25/25 and share a 75-point cap with text clues.
Music weeks use curated pairings. Retain the legacy algorithm for saved games.

## Training

Use ?level=easy&training=1 (or medium or hard) for a shuffled session without scoring or storage writes.

## Zoom detail

At 6× zoom the map loads assets/physical-map.svg, generated from Natural Earth
1:10m v5.1.2 land, minor islands, lakes, rivers and land borders. The original
map remains visible until the second image loads and on connection failure.
Run node tools/detail-map.mjs with Node 24 and network access to regenerate,
or supply a folder containing the five cached layer JSON files. Run
node tools/validate-projection.cjs to check the shared Robinson coordinates.
Data source: https://www.naturalearthdata.com/downloads/10m-physical-vectors/

## This Day in History

The home page loads one local month from data/history at a time. Each day
has three featured events and three additional entries. Browsing dates
does not change game progress. The calendar repeats annually, including
February 29 in leap years. Keep the two groups in chronological order.

The event texts are adapted from English Wikipedia contributors,
[Selected anniversaries](https://en.wikipedia.org/wiki/Wikipedia:Selected_anniversaries)
via the Wikimedia On This Day selected feed. Selection, ordering, spacing
and references to absent illustrations have been edited. Event texts
remain under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
Preserve the per-date source and license links when redistributing.

### Illustrated weekly journeys

The three curated quizzes use local images in assets/weekly. js/weekly-art.js
pairs each image with its caption, source file and licence. Click an image for
the full view and source. The John Webber house engraving (cook9.jpg) is
credited to the John Carter Brown Library, after John Webber, CC BY-SA 4.0
(https://creativecommons.org/licenses/by-sa/4.0/). The other images are public
domain according to their Wikimedia Commons file pages. Keep the image order,
questions and js/voyage.js legs in sync. Lines are approximate links through
selected waypoints, not exact tracks. Null waypoints break a path, including
at the international date line. The Apollo diagram is schematic. The studio generates schematic lines from the selected stops.

## Articles

Open `/article-studio.html` on the site to write in English with Swedish controls.
Text drafts stay in the current browser. Re-select the image after a reload.
Preview, download the ZIP, extract it and upload its contents together to the
repository root. Review the diff before committing. The first story is featured.
The displayed date does not schedule publication. Use one editor at a time and
wait for deployment before generating another package from the live site.

To edit existing stories, update `articles.json` and run `node tools/articles.mjs`
from the repository root. Also regenerate after changing the main navigation.
Separate paragraphs and ## headings with blank lines. Include image attribution,
rights information and HTTPS sources. Review facts and permissions before release.

## Optional private traffic report (Cloudflare Pages)

1. Create a D1 database and run database/traffic-d1.sql in its SQL console.
2. In the production Pages project bind that database as TRAFFIC_DB and add
   TRAFFIC_SECRET as an encrypted secret (random 32+ ASCII characters, no spaces).
   Never commit the secret. Deploy from the repo root including functions/.
   Static-only hosting cannot run the endpoint. Keep preview bindings separate.
3. Visit https://histoglyph.com/ directly, then open /statistics and enter the secret.
   Verify that an unauthenticated GET to /api/traffic returns 401.
   Use Cloudflare rate limiting for POST /api/traffic to reduce automated writes.

Game counts use the first submitted answer (including reveals) and the last answer or manual training review. They count games, not players. Starts and finishes can fall on different days. Re-run the idempotent SQL script when upgrading.

The report covers the last 30 UTC days. D1 retains daily aggregate totals until
deleted. No historical backfill. Direct/external navigations estimate visits,
not unique people. Hidden referrers, automation, blocked scripts and forged
events affect counts. Add new page slugs to js/traffic.mjs and include the
visits.mjs module on new pages. Play does not depend on the report.
