# Donation dashboard setup

1. Create a Supabase project. Enable email confirmation, set Site URL to the deployed origin and use /login after confirmation. Set the Auth password minimum to 8 and require lowercase, uppercase and symbols. If the provider groups symbols with digits, enable that stricter option and tell users to include a digit too.
2. Create and confirm the designated administrator in Supabase Auth using a fresh, unique password. The SQL checks the SHA-256 digest of the lowercase email to keep the address out of the repository. Only a confirmed account matching that digest gets the server-managed role.
3. Run donations.sql once in the SQL editor. Check that the final update matched one user. If the account was confirmed later, rerun just the final UPDATE. Keep the service role key private.
4. Set REACT_APP_SUPABASE_URL (no trailing slash) and REACT_APP_SUPABASE_PUBLISHABLE_KEY in Vercel and rebuild. For local development put these values in .env.local and run npm ci --legacy-peer-deps followed by npm start.
5. Verify /admin/dashboard with the administrator and /dashboard with two donors. Check status changes across accounts. Sign in again when the access token expires.

Old accounts were stored locally and need new registrations. Existing profiles remain on their original browser. No local donation records are uploaded automatically. Review and re-enter historical donations with their owners before retiring the old version. Submitting a donation shares contact and pickup details with the administrator.
