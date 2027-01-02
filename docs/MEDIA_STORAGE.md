# Media Storage

Uploads accept JPEG, PNG, WEBP, and PDF files according to destination purpose.

Supported providers:

- `local`: development only
- `supabase`: persistent production storage

Configure Supabase server-only variables in `server/.env`. Never place secrets in Vite variables or source control.
