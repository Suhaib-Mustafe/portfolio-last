# Final Corrections

The project and certificate editors now use authenticated multipart uploads instead of URL-only media fields. New project records are created as drafts before media upload. Gallery order is persisted in MongoDB.

Private Supabase resumes and certificates use signed delivery. Public project assets use the public images bucket.
