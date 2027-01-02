# Backend Phase 03 Report

## Status

| Area | Status |
|---|---|
| Admin authentication | IMPLEMENTED BUT UNVERIFIED |
| Admin dashboard | IMPLEMENTED |
| Message management | IMPLEMENTED |
| Project/content management | IMPLEMENTED |
| Public APIs | IMPLEMENTED |
| Cloudinary/local uploads | IMPLEMENTED BUT UNVERIFIED |
| Analytics | IMPLEMENTED |
| Browser dashboard verification | INCOMPLETE |
| Migration dry run | VERIFIED |

## Authentication

- Single-owner Admin model
- bcrypt password hashing
- Short-lived HttpOnly JWT access cookies
- Rotating opaque refresh-token sessions
- Session hashes stored in MongoDB
- Logout and logout-all
- Password change with session revocation
- Login rate limiting
- CSRF cookie/header validation
- No public registration

The account must be provisioned locally with `npm run create-admin`.

## Dashboard

The `/admin` route is a protected React dashboard using real MongoDB counts and events. It includes navigation, responsive layout, messages, analytics, content CRUD, profile, CV upload, settings, and activity log.

## APIs

Administrative APIs are under `/api/admin`; authentication APIs are under `/api/auth`. Read-only published content APIs are under `/api/public`.

Private message routes are excluded from public routes.

## Local media

Without Cloudinary credentials, uploads are stored in `server/uploads` and served by `/uploads`. This is development-only fallback storage.
