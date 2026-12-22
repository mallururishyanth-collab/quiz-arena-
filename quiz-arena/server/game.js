import { QUESTIONS, CATEGORIES } from './questions.js';
import { recordGame } from './leaderboard.js';

const rooms = new Map();

const timing = () => ({
  questionMs: Number(process.env.QUESTION_MS) || 15000,
  revealMs: Number(process.env.REVEAL_MS) || 5000,
});

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function makeCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I or O
  let code;
  do {
    code = Array.from({ length: 4 }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
  } while (rooms.has(code));
  return code;
}

function buildQuestions(category, count) {
  const pool = category === 'Mixed' ? QUESTIONS : QUESTIONS.filter((q) => q.category === category);
  return shuffle(pool)
    .slice(0, count)
    .map((q) => {
      const options = shuffle(q.options.map((text, i) => ({ text, correct: i === q.answer })));
      return { q: q.q, category: q.category, options: options.map((o) => o.text), answer: options.findIndex((o) => o.correct) };
    });
}

const cleanName = (n) => String(n || '').trim().replace(/\s+/g, ' ').slice(0, 16);

const publicPlayers = (room) =>
  [...room.players.values()].map((p) => ({
    id: p.id, name: p.name, score: p.score, answered: p.answer !== null, connected: p.connected,
  }));

const snapshot = (room) => ({
  code: room.code,
  hostId: room.hostId,
  state: room.state,
  settings: room.settings,
  players: publicPlayers(room),
});

const broadcast = (io, room) => io.to(room.code).emit('room:update', snapshot(room));

function sendQuestion(io, room) {
  const { questionMs } = timing();
  const q = room.questions[room.index];
  room.state = 'question';
  room.questionStart = Date.now();
  room.players.forEach((p) => {
    p.answer = null;
    p.gain = 0;
  });
  broadcast(io, room);
  io.to(room.code).emit('question:new', {
    index: room.index,
    total: room.questions.length,
    category: q.category,
    text: q.q,
    options: q.options,
    totalMs: questionMs,
    endsIn: questionMs,
  });
  room.timer = setTimeout(() => reveal(io, room), questionMs);
}

function reveal(io, room) {
  if (room.state !== 'question') return;
  clearTimeout(room.timer);
  const q = room.questions[room.index];
  room.state = 'reveal';

  const counts = q.options.map(() => 0);
  room.players.forEach((p) => {
    if (p.answer !== null) counts[p.answer] += 1;
    if (p.answer === null) p.streak = 0;
  });

  broadcast(io, room);
  io.to(room.code).emit('question:reveal', {
    correct: q.answer,
    counts,
    players: [...room.players.values()]
      .sort((a, b) => b.score - a.score)
      .map((p) => ({
        id: p.id, name: p.name, score: p.score, gain: p.gain, streak: p.streak,
        answered: p.answer !== null, correct: p.answer === q.answer,
      })),
  });

  room.timer = setTimeout(() => next(io, room), timing().revealMs);
}

function next(io, room) {
  room.index += 1;
  if (room.index >= room.questions.length) return finish(io, room);
  sendQuestion(io, room);
}

function finish(io, room) {
  room.state = 'finished';
  const ranked = [...room.players.values()].sort((a, b) => b.score - a.score);
  recordGame(ranked);
  broadcast(io, room);
  io.to(room.code).emit('game:over', {
    players: ranked.map((p) => ({ id: p.id, name: p.name, score: p.score })),
  });
}

const allAnswered = (room) => {
  const live = [...room.players.values()].filter((p) => p.connected);
  return live.length > 0 && live.every((p) => p.answer !== null);
};

function removePlayer(io, socket) {
  const room = rooms.get(socket.data.code);
  socket.leave(socket.data.code);
  socket.data.code = null;
  if (!room) return;

  const player = room.players.get(socket.id);
  if (!player) return;

  if (room.state === 'lobby' || room.state === 'finished') room.players.delete(socket.id);
  else player.connected = false;

  const live = [...room.players.values()].filter((p) => p.connected);
  if (live.length === 0) {
    clearTimeout(room.timer);
    rooms.delete(room.code);
    return;
  }
  if (room.hostId === socket.id) room.hostId = live[0].id;
  broadcast(io, room);
  if (room.state === 'question' && allAnswered(room)) reveal(io, room);
}

export function registerGame(io) {
  io.on('connection', (socket) => {
    socket.on('room:create', (data = {}, cb = () => {}) => {
      const name = cleanName(data.name);
      if (!name) return cb({ ok: false, error: 'Enter a nickname first' });
      const category = data.category === 'Mixed' || CATEGORIES.includes(data.category) ? data.category : 'Mixed';
      const count = Math.min(Math.max(Number(data.count) || 5, 3), 10);

      const room = {
        code: makeCode(),
        hostId: socket.id,
        state: 'lobby',
        settings: { category, count },
        players: new Map(),
        questions: [],
        index: 0,
        timer: null,
      };
      room.players.set(socket.id, { id: socket.id, name, score: 0, streak: 0, answer: null, gain: 0, connected: true });
      rooms.set(room.code, room);
      socket.join(room.code);
      socket.data.code = room.code;
      broadcast(io, room);
      cb({ ok: true, code: room.code });
    });

    socket.on('room:join', (data = {}, cb = () => {}) => {
      const name = cleanName(data.name);
      const code = String(data.code || '').trim().toUpperCase();
      const room = rooms.get(code);
      if (!name) return cb({ ok: false, error: 'Enter a nickname first' });
      if (!room) return cb({ ok: false, error: `No room with code ${code || '(empty)'}. Check the code and try again` });
      if (room.state !== 'lobby') return cb({ ok: false, error: 'That game has already started' });
      if (room.players.size >= 12) return cb({ ok: false, error: 'That room is full (12 players)' });
      if ([...room.players.values()].some((p) => p.name.toLowerCase() === name.toLowerCase()))
        return cb({ ok: false, error: 'Someone in that room already uses that nickname' });

      room.players.set(socket.id, { id: socket.id, name, score: 0, streak: 0, answer: null, gain: 0, connected: true });
      socket.join(code);
      socket.data.code = code;
      broadcast(io, room);
      cb({ ok: true, code });
    });

    socket.on('game:start', (_data, cb = () => {}) => {
      const room = rooms.get(socket.data.code);
      if (!room || room.hostId !== socket.id) return cb({ ok: false, error: 'Only the host can start the game' });
      if (room.state !== 'lobby') return cb({ ok: false, error: 'Game already running' });
      if (room.players.size < 2) return cb({ ok: false, error: 'Wait for at least one more player' });

      room.questions = buildQuestions(room.settings.category, room.settings.count);
      room.index = 0;
      room.players.forEach((p) => {
        p.score = 0;
        p.streak = 0;
      });
      sendQuestion(io, room);
      cb({ ok: true });
    });

    socket.on('answer:submit', (data = {}) => {
      const room = rooms.get(socket.data.code);
      const player = room?.players.get(socket.id);
      if (!room || !player || room.state !== 'question' || player.answer !== null) return;

      const q = room.questions[room.index];
      const choice = Number(data.choice);
      if (!Number.isInteger(choice) || choice < 0 || choice >= q.options.length) return;

      const { questionMs } = timing();
      const elapsed = Date.now() - room.questionStart;
      if (elapsed > questionMs + 300) return; // too late

      player.answer = choice;
      if (choice === q.answer) {
        player.streak += 1;
        const speed = Math.max(0, 1 - elapsed / questionMs); // 1 = instant, 0 = last moment
        const streakBonus = Math.min(player.streak - 1, 4) * 50;
        player.gain = Math.round(500 + 500 * speed) + streakBonus;
        player.score += player.gain;
      } else {
        player.streak = 0;
        player.gain = 0;
      }

      broadcast(io, room);
      if (allAnswered(room)) reveal(io, room);
    });

    socket.on('room:reset', () => {
      const room = rooms.get(socket.data.code);
      if (!room || room.hostId !== socket.id || room.state !== 'finished') return;
      clearTimeout(room.timer);
      room.state = 'lobby';
      room.index = 0;
      room.questions = [];
      [...room.players.values()].forEach((p) => {
        if (!p.connected) room.players.delete(p.id);
        else {
          p.score = 0;
          p.streak = 0;
          p.answer = null;
        }
      });
      broadcast(io, room);
    });

    socket.on('room:leave', () => removePlayer(io, socket));
    socket.on('disconnect', () => removePlayer(io, socket));
  });
}

export const _rooms = rooms; // exposed for tests
