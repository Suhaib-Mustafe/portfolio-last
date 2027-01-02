# Admin API

Authentication:

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `POST /api/auth/refresh`
- `GET /api/auth/me`
- `PATCH /api/auth/change-password`
- `POST /api/auth/logout-all`

Administrative:

- `GET /api/admin/dashboard`
- `GET /api/admin/messages`
- `GET /api/admin/messages/:id`
- `PATCH /api/admin/messages/:id`
- `DELETE /api/admin/messages/:id`
- `POST /api/admin/messages/:id/restore`
- `DELETE /api/admin/messages/:id/permanent`
- `POST /api/admin/messages/:id/reply`
- `/api/admin/projects`
- `/api/admin/skills`
- `/api/admin/services`
- `/api/admin/education`
- `/api/admin/experience`
- `/api/admin/certificates`
- `/api/admin/profile`
- `/api/admin/activity`
- `/api/admin/analytics`
- `/api/admin/settings/sessions`
- `POST /api/admin/upload`

Public aliases:

- `/api/profile`
- `/api/projects`
- `/api/projects/:slug`
- `/api/skills`
- `/api/services`
- `/api/education`
- `/api/experience`
- `/api/certificates`

Namespaced equivalents remain available under `/api/public/*`.
