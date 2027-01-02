# Security Checklist

- JWT access and refresh secrets remain server-side.
- Access and refresh tokens use HttpOnly cookies.
- State-changing admin routes require CSRF validation.
- Public and admin CORS origins are explicit.
- Proxy trust is disabled.
- Request bodies are limited.
- Login and contact endpoints use rate limiting.
- MongoDB update fields are allowlisted.
- Public endpoints exclude private messages and unpublished content.
- Uploaded file extensions, MIME types, and signatures are validated.
- Production uploads require external storage rather than ephemeral local files.
