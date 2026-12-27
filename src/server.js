import { serve } from '@hono/node-server';
import { app } from './app.js';
import { db } from './db.js';
const port = Number(process.env.PORT) || 3000;
const server = serve({ fetch: app.fetch, port }, (info) => {
    console.log(`Full-stack app running at http://localhost:${info.port}`);
});// Graceful shutdown for Docker / Kubernetes
for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => {
        console.log(`\n${signal} received: closing HTTP server and SQLite DB...`);
        server.close(() => {
            db.close();
            process.exit(0);
        });
    });
}