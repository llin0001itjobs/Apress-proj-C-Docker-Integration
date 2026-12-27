import { Hono } from 'hono';
import { NoteRepo } from './db.js';
export const app = new Hono();
// REST API Routes
app.get('/api/notes', (c) => c.json({ notes: NoteRepo.all() }));
app.post('/api/notes', async (c) => {
    const { content } = await c.req.json();
    if (!content?.trim()) return c.json({ error: 'Content required' }, 400);
    const note = NoteRepo.create(content.trim());
    return c.json(note, 201);
});
app.delete('/api/notes/:id', (c) => {
    NoteRepo.remove(Number(c.req.param('id')));
    return c.json({ deleted: true });
});
// Serve lightweight full-stack frontend UI
app.get('/', (c) => c.html(`
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${process.env.APP_TITLE || 'Node 26 App'}</title>
<style>
body { font-family: system-ui, sans-serif; max-width: 600px; margin: 2rem
auto; padding: 0 1rem; }
form { display: flex; gap: 0.5rem; margin-bottom: 1.5rem; }
input { flex: 1; padding: 0.5rem; font-size: 1rem; }
button { padding: 0.5rem 1rem; cursor: pointer; }
li { display: flex; justify-content: space-between; padding: 0.5rem 0;
border-bottom: 1px solid #eee; }
</style>
</head>
<body>
<h1>${process.env.APP_TITLE || 'Node 26 App'}</h1><form id="note-form">
<input id="note-input" placeholder="Write a note..." required />
<button type="submit">Add</button>
</form>
<ul id="notes-list"></ul>
<script type="module">
const list = document.getElementById('notes-list');
const form = document.getElementById('note-form');
const input = document.getElementById('note-input');
async function loadNotes() {
const res = await fetch('/api/notes');
const { notes } = await res.json();
list.innerHTML = notes.map(n => \`
<li>
<span>\${n.content}</span>
<button onclick="deleteNote(\${n.id})">✕</button>
</li>
\`).join('');
}
window.deleteNote = async (id) => {
await fetch(\`/api/notes/\${id}\`, { method: 'DELETE' });
loadNotes();
};
form.addEventListener('submit', async (e) => {
e.preventDefault();
await fetch('/api/notes', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ content: input.value })
});
input.value = '';
loadNotes();
});
loadNotes();
</script>
</body>
</html>
`));