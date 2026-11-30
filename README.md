# Bob's Farm at Granville: Farm Skills Challenge

A three-stage screening game for **Farm Hand** applicants at Bob's Farm at Granville (step 2 of the hiring process on the job posting):

1. **Mix the feed**: five feed-mixing math problems.
2. **Feeding time**: mix each ration and feed the animals by the feed chart.
3. **What would you do?**: 25 situations, 5 for each Big Five (OCEAN) trait. Produces a 1-5 score per trait, a radar chart, and a match % against the Farm Hand profile on the job posting (dependable, calm under pressure, patient, friendly).

- `docs/index.html`: the game (served by GitHub Pages).
- `data/results.csv`: one row per finished game, added automatically.
- `relay/github-csv-relay.gs`: Google Apps Script that writes rows to the CSV. Paste it into script.google.com; it is not run by GitHub.

## Secrets and settings

Copy `.env.example` to `.env` (git-ignored) and fill it in. Apps Script can't read `.env`, so add the same names and values under **Project Settings > Script Properties** in script.google.com. Never put the GitHub token in `docs/index.html`: that page is public.

Look candidates up by number: open `data/results.csv` on GitHub and use the search box above the table.
