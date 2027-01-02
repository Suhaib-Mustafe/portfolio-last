# Content Migration

The migration script is idempotent and never deletes existing messages or collections.

Preview:

```powers
cd server
npm run migrate-content
```

Execute only after review:

```powers
cd server
npm run migrate-content -- --execute
```

The seed preserves existing records by unique slug or matching identity and uses insert-on-absence behavior. Manually edited records are not replaced.
