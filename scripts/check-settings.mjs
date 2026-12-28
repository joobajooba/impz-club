// Runs before every build (npm run build, which is what Vercel uses). It stops the build when the
// website's settings are missing or point at the wrong Supabase project, so a bad deploy never
// replaces the live site. The game has its own project: see supabase/README.md.
import { readFileSync } from 'node:fs';
import { loadEnv } from 'vite';

const env = loadEnv('production', process.cwd(), 'VITE_');
const csp = readFileSync(new URL('../vercel.json', import.meta.url), 'utf8');
const problems = ['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY', 'VITE_TURNSTILE_SITE_KEY']
  .filter(name => !env[name])
  .map(name => `${name} is not set.`);
if (env.VITE_SUPABASE_URL && !csp.includes(` ${env.VITE_SUPABASE_URL} `)) {
  problems.push("VITE_SUPABASE_URL is not the website's Supabase project, the one the security policy in vercel.json allows.");
}
if (/^sb_secret_/.test(env.VITE_SUPABASE_PUBLISHABLE_KEY ?? '')) {
  problems.push('VITE_SUPABASE_PUBLISHABLE_KEY holds a secret key. Use the publishable one.');
}
if (problems.length) {
  console.error(`\nThe site was not built:\n${problems.map(p => `- ${p}`).join('\n')}\nSee docs/live-settings.md.\n`);
  process.exit(1);
}
