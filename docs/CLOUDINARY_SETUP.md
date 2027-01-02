# Cloudinary Migration

Cloudinary is no longer used by the backend and has been removed from server dependencies.

New media uses Supabase Storage or local development storage. Existing legacy Cloudinary URLs remain compatible only when already stored in database fields.
