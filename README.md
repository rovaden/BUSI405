# Bob's Farms Hiring Game

A three-stage screening game for farmer applicants at Bob's Farms petting zoo.

- `docs/index.html`: the game (served by GitHub Pages).
- `data/results.csv`: one row per finished game, added automatically.
- `relay/github-csv-relay.gs`: Google Apps Script that writes rows to the CSV. Paste it into script.google.com; it is not run by GitHub.

## Secrets and settings

Copy `.env.example` to `.env` (git-ignored) and fill it in. Apps Script can't read `.env`, so add the same names and values under **Project Settings > Script Properties** in script.google.com. Never put the GitHub token in `docs/index.html`: that page is public.

Look candidates up by number: open `data/results.csv` on GitHub and use the search box above the table.
