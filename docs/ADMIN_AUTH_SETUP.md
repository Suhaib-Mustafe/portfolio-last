# Admin Authentication Setup

## Create the owner account

Run this command locally:

```powers
cd server
npm run create-admin
```

Enter the owner email, a hidden password, and confirmation. The script validates the password and stores only a bcrypt hash.

Use a unique password of at least 12 characters with uppercase, lowercase, number, and symbol characters.

## Required secrets

Add long random values to `server/.env`:

```text
JWT_ACCESS_SECRET=<long-random-secret>
JWT_REFRESH_SECRET=<different-long-random-secret>
JWT_ISSUER=suhaib-tech
JWT_AUDIENCE=suhaib-tech-admin
ACCESS_TOKEN_MINUTES=15
REFRESH_TOKEN_DAYS=7
BCRYPT_WORK_FACTOR=12
```

Never commit `.env` or expose these values to Vite variables.

## Password recovery

```powers
cd server
npm run reset-admin-password
```

This resets the owner password after verification and revokes all sessions.

## Login

Open `http://localhost:5173/admin/login`. Login cookies are HttpOnly. Administrative state changes require the CSRF token cookie and matching `X-CSRF-Token` header.
