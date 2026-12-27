FROM node:26-alpine
# Create app directory and set non-root ownership
WORKDIR /app
RUN mkdir -p /app/data && chown -R node:node /app
# Install production dependencies first (leverages Docker layer cache)
COPY --chown=node:node package*.json ./
RUN npm ci --omit=dev
# Copy application source
COPY --chown=node:node . .
# Run as unprivileged 'node' user for security
USER node
ENV NODE_ENV=production
ENV PORT=3000
ENV DB_PATH=/app/data/app.db
EXPOSE 3000
# Built-in healthcheck using Node's native fetch()
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
CMD node -e "fetch('http://localhost:3000/api/notes').then(r => \
process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"
# Run directly as PID 1 (no nodemon/pm2 wrapper) so SIGTERM works cleanly
CMD ["node", "src/server.js"]