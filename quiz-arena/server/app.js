import express from 'express';
import http from 'http';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { Server } from 'socket.io';
import { registerGame } from './game.js';
import { topPlayers } from './leaderboard.js';
import { CATEGORIES } from './questions.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const origin = process.env.CLIENT_URL || true;
  const app = express();
  app.use(cors({ origin }));

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  app.get('/api/categories', (req, res) => res.json(['Mixed', ...CATEGORIES]));
  app.get('/api/leaderboard', (req, res) => res.json(topPlayers(20)));

  // In production, serve the built React app from the same server
  const dist = path.join(__dirname, '..', 'client', 'dist');
  if (fs.existsSync(dist)) {
    app.use(express.static(dist));
    app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
  }

  const httpServer = http.createServer(app);
  const io = new Server(httpServer, { cors: { origin } });
  registerGame(io);
  return { app, httpServer, io };
}
