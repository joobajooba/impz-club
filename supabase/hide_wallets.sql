-- Keeps full wallet addresses inside the server (2026-12-28). For the GAME's project, phlixtsxxuicatmrmdou.
-- Run once in the Supabase SQL editor, after the new website is live.
--
-- The game reads these tables through api/profile.js, api/imps.js and its own server, which all use the
-- secret key. Browsers never need to, so this makes sure the public key can't. The servers are not affected,
-- no rows change, and it is safe to run twice.

do $$
declare
  t text;
begin
  foreach t in array array['profiles', 'profile_private', 'imp_coin_balances', 'imp_coin_claims',
                           'saved_imps', 'game_saves', 'wallet_connections'] loop
    if to_regclass('public.' || t) is not null then
      execute format('revoke all on public.%I from public, anon, authenticated', t);
    end if;
  end loop;
end $$;

-- Check: this lists every table or view in "public" that browsers can still read. None of the ones above
-- should be in it. If another one has a wallet column, it needs the same treatment.
select c.relname as still_readable,
       exists (select 1 from pg_attribute a where a.attrelid = c.oid and a.attname ilike '%wallet%') as has_wallet
from pg_class c
where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'v', 'm', 'p')
  and (has_any_column_privilege('anon', c.oid, 'select') or has_any_column_privilege('authenticated', c.oid, 'select'));
