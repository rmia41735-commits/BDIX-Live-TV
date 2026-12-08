# Isolated V4 preview
Use a separate Vercel project with root directory v4-preview, framework Other, no build command, no production domain transfer. Deploy only the development branch after verifying project linkage. Serve over HTTPS. Do not use production credentials.
Staging administrator: create or identify an authorized user in Supabase Authentication > Users. Have the owner approve the exact UUID before setting trusted app_metadata.v4_admin to true using the Auth admin API. Never grant based on user_metadata. Sign in again after role changes.
Run node --test backend/*.test.mjs from v4-preview. Test login, report submission, duplicate rejection, cross-user denial, administrator resolution and logout using staging-only accounts. Do not publish credentials.
Monitoring is local playback telemetry only; no arbitrary URL server probes. Scheduled monitoring requires an approved catalog of authorized endpoints and a separate scheduler.
