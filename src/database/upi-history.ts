import * as SQLite from 'expo-sqlite';

type UpiRow = { upi_id: string };

let databasePromise: Promise<SQLite.SQLiteDatabase> | undefined;

async function getDatabase() {
  if (!databasePromise) {
    databasePromise = (async () => {
      const database = await SQLite.openDatabaseAsync('qwikqr.db');
      await database.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS saved_upi_ids (
          id INTEGER PRIMARY KEY NOT NULL,
          upi_id TEXT NOT NULL UNIQUE,
          created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
      `);
      return database;
    })();
  }
  return databasePromise;
}

export async function saveUpiId(upiId: string) {
  const database = await getDatabase();
  await database.runAsync(
    'INSERT OR IGNORE INTO saved_upi_ids (upi_id) VALUES (?)',
    upiId.trim(),
  );
}

export async function findUpiIdSuggestions(query: string): Promise<string[]> {
  const database = await getDatabase();
  const normalizedQuery = `${query.trim()}%`;
  const rows = await database.getAllAsync<UpiRow>(
    'SELECT upi_id FROM saved_upi_ids WHERE upi_id LIKE ? ORDER BY created_at DESC, id DESC LIMIT 8',
    normalizedQuery,
  );
  return rows.map((row) => row.upi_id);
}

export async function getRecentUpiIds(): Promise<string[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<UpiRow>(
    'SELECT upi_id FROM saved_upi_ids ORDER BY created_at DESC, id DESC LIMIT 8',
  );
  return rows.map((row) => row.upi_id);
}
