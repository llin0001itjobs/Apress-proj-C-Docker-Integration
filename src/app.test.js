import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
process.env.DB_PATH = ':memory:'; // Isolate tests in RAM
const { app } = await import('./app.js');
describe('Full-Stack Notes API', () => {
    it('creates and retrieves a note via Web Request/Response', async () => {
        const createRes = await app.request('/api/notes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content: 'Test native SQLite + Hono' }),
        });
        assert.strictEqual(createRes.status, 201);
        const listRes = await app.request('/api/notes');
        const body = await listRes.json();
        assert.strictEqual(body.notes.length, 1);
        assert.strictEqual(body.notes[0].content, 'Test native SQLite + Hono');
    });
});
