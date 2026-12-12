# Migration 013–014 rollback notes

These migrations are additive and preserve existing challenge, question, attempt, XP, quiz and progress rows.

## Preferred rollback

Roll back the application deployment and leave the new tables and columns in place. The old code ignores the additive fields. Do not delete version/session rows after students have used them.

## Physical rollback conditions

Only consider removing the additions in a maintenance window after verifying that `challenge_game_sessions` is empty, no new attempt references a non-legacy configuration version, and all original attempt IDs/counts/XPs match the pre-migration audit. Before removing `challenge_configuration_versions`, set `challenge_attempts.configuration_version_id` and `game_session_id` to NULL. Remove the `challenge_attempts` foreign keys and columns, then remove `challenge_game_sessions`, `challenge_configuration_versions`, and `adventure_worlds` in dependency order. This would discard new configuration history and World metadata, so it is not an automatic rollback.

Migration 014 only seeds version 1's current configuration baseline. Reverting that snapshot means setting its payload back to NULL; historical version 0 remains an opaque `legacy` marker and must not be assigned a fabricated payload.
