# Backend Phase 02 Report

## Status Summary

| Area | Status |
|---|---|
| Contact API | IMPLEMENTED BUT UNVERIFIED |
| MongoDB message storage | IMPLEMENTED BUT UNVERIFIED |
| Email notification system | IMPLEMENTED BUT UNVERIFIED |
| SMTP configuration | INCOMPLETE |
| Spam protection | IMPLEMENTED |
| Frontend integration | IMPLEMENTED BUT UNVERIFIED |
| Automated backend tests | VERIFIED |
| Frontend lint/build | VERIFIED |
| Live email delivery | NOT TESTED |

## Contact Workflow

1. The frontend sends `POST /api/contact` as JSON.
2. The server applies the dedicated rate limiter and validates the strict Zod schema.
3. Honeypot submissions are silently accepted.
4. Idempotency and a ten-minute normalized fingerprint prevent duplicate accidental submissions.
5. The message is stored in MongoDB.
6. When notification delivery is enabled, the record is claimed and the SMTP notification is processed.
7. SMTP failures remain associated with the saved message and use a persistent retry schedule.

## API

`POST /api/contact`

```json
{
  "name": "Ahmed Mohamed",
  "email": "ahmed@example.com",
  "inquiryType": "Web Development",
  "message": "I would like to discuss building an online store.",
  "idempotencyKey": "optional-unique-retry-key"
}
```

The idempotency key may also be sent as `X-Idempotency-Key`. Admin fields and unknown fields are rejected.

Successful response:

```json
{
  "success": true,
  "message": "Thank you! Your message has been received."
}
```

## Validation

- Name: required, trimmed, 2-100 characters.
- Email: required, trimmed, normalized to lowercase, valid format, maximum 254 characters.
- Inquiry type: one of the seven frontend options.
- Message: required, trimmed, 10-3000 characters.
- Payload: JSON only, maximum 100 KB.

## Database Fields

The existing `Message` model now includes message administration fields and notification tracking:

- `status`, `isRead`, `isStarred`, `repliedAt`
- `notificationStatus`: pending, processing, sent, failed, or disabled
- `notificationAttempts`, `notificationSentAt`, `nextRetryAt`, `lastNotificationError`
- `fingerprint`, `duplicateExpiresAt`, `idempotencyKey`
- `autoReplySentAt`
- Mongoose timestamps

Private messages remain inaccessible through public GET routes.

## Email and Retry Behavior

Notifications use Nodemailer and SMTP environment variables. TLS certificate verification remains enabled. When disabled, valid messages are stored and notification status is set to `disabled`.

The retry policy starts immediately and schedules failures after 1, 5, and 15 minutes. The default maximum is four attempts. Atomic notification claiming and stale-processing recovery protect against duplicate workers.

## Spam Protection

- Dedicated contact rate limit: configurable, default 5 per 15 minutes per IP.
- Trust proxy is disabled; forwarded IP headers are not trusted.
- Hidden honeypot field with zero keyboard and screen-reader visibility.
- Ten-minute duplicate fingerprint.
- Optional idempotency key.
- Strict JSON, unknown-field rejection, and 100 KB body limit.

## Frontend Integration

The existing form now submits through `submitContact` and uses the existing API client. It preserves input on failure, resets and removes the draft after success, disables repeated submission while sending, and provides an email-draft fallback. `VITE_API_BASE_URL` is stored in the ignored `.env.local` file.

## Tests

The backend test suite covers contact validation, honeypot behavior, database-unavailable behavior, private route absence, HTML escaping, retry scheduling, and mocked JSON SMTP transport. Real SMTP and MongoDB Atlas storage were not used in automated tests.

## Environment Still Required

- `SMTP_USER`
- `SMTP_PASS`
- `EMAIL_FROM`
- Optional live SMTP enablement with `EMAIL_NOTIFICATIONS_ENABLED=true`

Email credentials were not added or exposed.

## Limitations

- Real SMTP delivery remains unverified.
- MongoDB contact storage remains unverified without a live test database.
- Persistent worker dispatch requires the backend process to remain running.
- There is no admin dashboard or public message listing.
