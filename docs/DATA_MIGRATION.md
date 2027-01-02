# Data Migration

Preview without writes:

```powers
cd server
npm run migrate-content
```

Execute only after explicit owner review:

```powers
cd server
npm run migrate-content -- --execute
```

The migration is idempotent and uses insert-on-absence. It does not delete messages, administrators, sessions, or existing collections.
