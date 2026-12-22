import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import os from 'os';
import path from 'path';
import { io as connect } from 'socket.io-client';

process.env.QUESTION_MS = '3000';
process.env.REVEAL_MS = '150';
process.env.LEADERBOARD_FILE = path.join(os.tmpdir(), `quiz-arena-test-${Date.now()}.json`);

const { createApp } = await import('../app.js');
const { httpServer, io } = createApp();
await new Promise((r) => httpServer.listen(0, r));
const url = `http://localhost:${httpServer.address().port}`;

const clients = [];
const client = () => {
  const c = connect(url, { transports: ['websocket'] });
  clients.push(c);
  return c;
};
const emit = (c, ev, data) => new Promise((res) => c.emit(ev, data, res));
const once = (c, ev) => new Promise((res) => c.once(ev, res));

after(() => {
  clients.forEach((c) => c.close());
  io.close();
  httpServer.close();
});

test('full game: create, join, play, leaderboard', async () => {
  const host = client();
  const guest = client();
  await Promise.all([once(host, 'connect'), once(guest, 'connect')]);

  assert.equal((await emit(host, 'room:create', { name: '' })).ok, false, 'rejects empty nickname');
  const created = await emit(host, 'room:create', { name: 'Asha', category: 'Tech', count: 3 });
  assert.ok(created.ok);
  assert.match(created.code, /^[A-Z]{4}$/);

  assert.equal((await emit(guest, 'room:join', { name: 'Ravi', code: 'ZZZZ' })).ok, false, 'rejects unknown code');
  assert.equal((await emit(guest, 'room:join', { name: 'asha', code: created.code })).ok, false, 'rejects duplicate name');
  assert.ok((await emit(guest, 'room:join', { name: 'Ravi', code: created.code.toLowerCase() })).ok);

  assert.equal((await emit(guest, 'game:start')).ok, false, 'only host can start');

  // answer every question; host always picks 0, guest answers wrong-ish choice 1
  const results = [];
  host.on('question:new', () => host.emit('answer:submit', { choice: 0 }));
  guest.on('question:new', () => guest.emit('answer:submit', { choice: 1 }));
  host.on('question:reveal', (r) => results.push(r));
  const over = once(host, 'game:over');

  const started = Date.now();
  assert.ok((await emit(host, 'game:start')).ok);
  const final = await over;

  assert.ok(Date.now() - started < 2500, 'reveals early when everyone has answered');
  assert.equal(results.length, 3);
  results.forEach((r) => assert.equal(r.counts.reduce((a, b) => a + b, 0), 2));
  assert.equal(final.players.length, 2);
  assert.ok(final.players[0].score >= final.players[1].score, 'sorted by score');
  assert.equal(final.players.reduce((s, p) => s + p.score, 0) > 0, true, 'someone scored');

  const board = await (await fetch(`${url}/api/leaderboard`)).json();
  assert.equal(board.length, 2);
  assert.equal(board[0].games, 1);
});
