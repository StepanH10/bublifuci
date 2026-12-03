// Express aplikace: API pod /api, v produkci i statický frontend.
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { IS_PROD, SERVER_ROOT } from './config.js';
import healthRouter from './routes/health.js';
import placesRouter from './routes/places.js';

const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

// --- REST API ---
app.use('/api/v1/health', healthRouter); // Tour de Cloud: úloha Health check
app.use('/api/health', healthRouter); // původní adresa, necháváme kvůli kompatibilitě
app.use('/api/places', placesRouter);

// Neznámý endpoint pod /api
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Endpoint nenalezen' });
});

// --- Frontend (jen produkce, sestavený přes `npm run build`) ---
const CLIENT_DIST = path.resolve(SERVER_ROOT, '..', 'client', 'dist');
if (IS_PROD && fs.existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST));
  // Ostatní GET požadavky vrací index.html (příprava na routing ve frontendu).
  app.get('*', (req, res) => res.sendFile(path.join(CLIENT_DIST, 'index.html')));
}

// --- Zpracování chyb: vždy JSON { error } ---
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // Nevalidní JSON v těle požadavku nebo příliš velké tělo
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Nevalidní JSON' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Požadavek je příliš velký' });
  }
  console.error(err);
  res.status(500).json({ error: 'Interní chyba serveru' });
});

export default app;
