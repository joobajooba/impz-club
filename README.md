# impz-club

The Club Impz website, https://www.impz.club. Vercel puts `main` live.

| Folder | What it is |
| --- | --- |
| `src/`, `static/`, `index.html` | The website (React and Vite). Files in `static/` are published as they are. |
| `api/` | Server files for the NFTs and the game. **Not part of the website, but both break without them.** |
| `supabase/` | The website's database and server functions, plus two old scripts for the game's database |
| `docs/` | Notes. Start with `project-note.md`, `live-settings.md` and `launch-checklist.md`. |
| `tests/` | `npm test` runs the checks that need no live account |

## Addresses that must keep working

| Address | Used by |
| --- | --- |
| `/api/metadata/<id>` | The IMPLINGZ contract: names, pictures and traits on OpenSea and in wallets |
| `/avatars/*.glb`, `/avatars/*.mml` | The 3D avatar link in those details |
| `/api/profile`, `/api/imps` | The game (`joobajooba/club-impz`): sign-in, usernames, Imp Coins and owned traits |
| `/api/ipfs/<cid>/<id>` | Impling pictures, passed on from IPFS |

`/api/profile` never sends a full wallet address, only the short form (`0x71c7…8976f`), and shows an account only to its own signed-in wallet. The one exception is the sign-in message, which repeats the address it was asked for. Keep it that way: holders' addresses are public on the blockchain, so a lookup by address would tie every username to its wallet.

## Two databases

The website uses Supabase project `pxynbwxueyjvrkirnbbl`. The game's server files use `phlixtsxxuicatmrmdou`. See `supabase/README.md`.

## Run it

Copy `.env.example` to `.env.local`, fill it in, then `npm install` and `npm start`.
