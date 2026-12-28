# Supabase

There are two projects. Never run one project's files against the other: both have a `profiles` table, with different columns.

| Project | Used by | Files here |
| --- | --- | --- |
| `pxynbwxueyjvrkirnbbl` | The website: email accounts, members, wallet linking | `migrations/`, `functions/`, `config.jsonc` |
| `phlixtsxxuicatmrmdou` | The game, through `api/profile.js` and `api/imps.js`: wallet accounts, Imp Coins, saves | `profile_accounts.sql`, `saved_imps.sql`, `hide_wallets.sql` (run by hand, once) |

Don't delete or pause either one. Link the Supabase command line only to the website's project:
`npx supabase link --project-ref pxynbwxueyjvrkirnbbl`.
