import db from '../config/db.js';

let cached = null;
let checkedAt = 0;

export async function getUserSchemaCapabilities() {
  if (cached && Date.now() - checkedAt < 30000) return cached;
  const [rows] = await db.execute(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME IN ('username', 'is_active')`
  );
  const columns = new Set(rows.map((row) => row.COLUMN_NAME));
  cached = { username: columns.has('username'), status: columns.has('is_active') };
  checkedAt = Date.now();
  return cached;
}

export function clearUserSchemaCapabilitiesCache() {
  cached = null;
  checkedAt = 0;
}
