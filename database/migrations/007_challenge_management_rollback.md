# Challenge management migration rollback strategy

Migration `007_challenge_management.sql` is additive except for removing the
old unique index on `challenges.subchapter_id`. To roll back the application,
first deploy the prior application version while leaving the added nullable or
defaulted columns in place. The old student code ignores those columns, so this
is the safe rollback path and it preserves newly authored metadata and history.

Do not recreate the old unique index while multiple challenges share a
subchapter. Before a schema rollback, take a database backup and check:

```sql
SELECT subchapter_id, COUNT(*) AS challenge_count
FROM challenges
GROUP BY subchapter_id
HAVING COUNT(*) > 1;
```

If that query returns rows, keeping the additive columns and non-unique
relationship index is required to preserve challenge records. If it returns no
rows and no authored data depends on the new columns, a DBA may restore the
unique index and remove the new columns in a separately reviewed maintenance
window. Never remove `challenge_attempts`, XP transactions, progress rows, or
challenge/question IDs as part of rollback.
