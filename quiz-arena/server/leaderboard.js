// All-time leaderboard, persisted to a small JSON file (swap for a database later if you like).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let data = null;

const file = () => process.env.LEADERBOARD_FILE || path.join(__dirname, 'data', 'leaderboard.json');

function load() {
  if (data) return data;
  try {
    data = JSON.parse(fs.readFileSync(file(), 'utf8'));
  } catch {
    data = {};
  }
  return data;
}

function save() {
  try {
    fs.mkdirSync(path.dirname(file()), { recursive: true });
    fs.writeFileSync(file(), JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Could not save leaderboard:', err.message);
  }
}

// players: array sorted by score, highest first
export function recordGame(players) {
  const db = load();
  players.forEach((p, rank) => {
    const key = p.name.toLowerCase();
    const row = db[key] || { name: p.name, totalScore: 0, games: 0, wins: 0, bestGame: 0 };
    row.name = p.name;
    row.totalScore += p.score;
    row.games += 1;
    row.bestGame = Math.max(row.bestGame, p.score);
    if (rank === 0 && players.length > 1 && p.score > 0) row.wins += 1;
    db[key] = row;
  });
  save();
}

export function topPlayers(limit = 20) {
  return Object.values(load())
    .sort((a, b) => b.totalScore - a.totalScore)
    .slice(0, limit);
}
