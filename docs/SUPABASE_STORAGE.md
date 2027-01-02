# Supabase Storage

Supabase Storage is used only for files. MongoDB Atlas remains the application database.

Project URL: `https://lebsivniojafjunpmcri.supabase.co`

Buckets:

- `portfolio-images`: public, JPEG/PNG/WEBP, 5 MB
- `portfolio-resumes`: private, PDF, 5 MB
- `portfolio-certificates`: private, PDF/JPEG/PNG/WEBP, 5 MB

Add this server-only configuration to `server/.env`:

```text
STORAGE_PROVIDER=supabase
SUPABASE_URL=https://lebsivniojafjunpmcri.supabase.co
SUPABASE_SECRET_KEY=
SUPABASE_RESUMES_BUCKET=portfolio-resumes
SUPABASE_IMAGES_BUCKET=portfolio-images
SUPABASE_CERTIFICATES_BUCKET=portfolio-certificates
MAX_UPLOAD_SIZE_MB=5
SUPABASE_SIGNED_URL_EXPIRY=300
```

Place the secret only in `SUPABASE_SECRET_KEY` or legacy `SUPABASE_SERVICE_ROLE_KEY`.

Read-only verification:

```powers
cd server
npm run storage:check
```
