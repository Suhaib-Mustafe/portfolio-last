# SMTP Setup

Email notifications are disabled until SMTP credentials are explicitly configured.

## Gmail SMTP

1. Use the Gmail account that should send portfolio notifications.
2. Enable 2-Step Verification on that account.
3. Create a Gmail App Password for "Mail".
4. Use the app password only in `server/.env`; never commit or place it in frontend variables.

Add these values:

```text
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-address@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=your-address@gmail.com
CONTACT_RECEIVER_EMAIL=suhaybmustafe548@gmail.com
EMAIL_NOTIFICATIONS_ENABLED=true
AUTO_REPLY_ENABLED=false
```

`EMAIL_FROM` is the authenticated sender account. Gmail SMTP normally requires it to match `SMTP_USER`.

## Verification

Start the backend and submit a real test message only after you approve a live delivery:

```powers
cd server
npm run dev
```

Afterward, verify the receiver inbox and the message's `notificationStatus` before changing `AUTO_REPLY_ENABLED`.

## Troubleshooting

- `EAUTH` or authentication failure: verify 2-Step Verification and use an App Password, not the regular Gmail password.
- `ETIMEDOUT` or `ECONNECTION`: verify network access, SMTP host, and port.
- Certificate failure: keep TLS verification enabled and do not disable certificate validation.
- No notifications: confirm `EMAIL_NOTIFICATIONS_ENABLED=true` and restart the server after `.env` changes.
- Auto-reply sends unexpectedly: set `AUTO_REPLY_ENABLED=false`.

Do not include credentials in source control, screenshots, logs, or documentation.
