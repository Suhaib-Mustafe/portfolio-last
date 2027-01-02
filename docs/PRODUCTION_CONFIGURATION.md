# Production Configuration

Set `VITE_PUBLIC_SITE_URL` only after the public domain is owned and configured. Set `VITE_API_BASE_URL` to the production backend origin.

Backend production configuration requires:

- MongoDB URI
- Explicit allowed frontend origins
- JWT access and refresh secrets
- SMTP variables
- Supabase storage variables
- HTTPS-compatible secure cookies

No secret values are stored in frontend files or documentation.
