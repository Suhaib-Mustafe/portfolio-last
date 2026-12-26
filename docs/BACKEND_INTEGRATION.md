# Contact Backend Integration

Leave `VITE_API_BASE_URL` empty for mailto-only behavior. Set it to the public API origin to enable API submission.

## Endpoint

`POST /api/contact`

## Request

```json
{
  "name": "string",
  "email": "string",
  "inquiryType": "string",
  "message": "string"
}
```

## Success response

```json
{
  "accepted": true
}
```

The frontend supports validation errors, 429 rate limits, network failures and 15-second timeouts.
