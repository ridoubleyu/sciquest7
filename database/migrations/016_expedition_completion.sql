-- Persist the first server-verified completion without creating a parallel reward ledger.
ALTER TABLE student_expedition_saves
  ADD COLUMN completed_at TIMESTAMP NULL DEFAULT NULL AFTER updated_at;
