import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
const dbPath = process.env.DB_PATH || './data/app.db';
if (dbPath !== ':memory:') {
    mkdirSync(path.dirname(dbPath), { recursive: true });
}
export const db = new DatabaseSync(dbPath);
db.exec(`
PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS notes (
id INTEGER PRIMARY KEY AUTOINCREMENT,
content TEXT NOT NULL,
created_at TEXT DEFAULT CURRENT_TIMESTAMP
) STRICT;`);
export const NoteRepo = {
    all: () => db.prepare('\
		SELECT id, content, created_at FROM notes ORDER BY id DESC')
	.all(),
create: (content) => {
        const stmt = db.prepare('\
			INSERT INTO notes (content) VALUES (?) RETURNING id, content, created_at');
return stmt.get(content);
    },
        remove: (id) => db.prepare('DELETE FROM notes WHERE id = ?').run(id),
};
