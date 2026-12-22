# Quiz Arena

A real-time multiplayer quiz game. One player hosts a room, friends join with a 4-letter code, and everyone races through timed questions with live standings and an all-time leaderboard.

Built with **React (Vite)**, **Node.js + Express** and **Socket.IO**.

## Features

- **Rooms:** host creates a room (category and number of questions), others join with a 4-letter code (up to 12 players)
- **Real-time play:** the server pushes each question to every player at once and runs the countdown
- **Speed-based scoring:** 500 to 1000 points for a correct answer (faster is higher), plus a streak bonus of up to 200
- **Live standings:** updated after every question, with each player's points gained
- **Early reveal:** the round ends as soon as every connected player has answered
- **Host controls:** start the game, play again with the same group, host passes to another player if the host leaves
- **All-time leaderboard:** total score, wins and games played, saved to a JSON file
- **Fair play:** correct answers never leave the server until the reveal, and scoring and timing are computed server-side

## Project structure

```
quiz-arena/
├── server/
│   ├── index.js        starts the HTTP + Socket.IO server
│   ├── app.js          Express routes + Socket.IO setup (serves client/dist in production)
│   ├── game.js         room and game logic (all socket events)
│   ├── questions.js    question bank (32 questions, 4 categories)
│   ├── leaderboard.js  all-time leaderboard persisted to data/leaderboard.json
│   └── test/           integration test (two simulated players play a full game)
└── client/src/
    ├── App.jsx         socket listeners and screen switching
    └── components/     Home, Lobby, Game, Final, GlobalBoard
```

## Run it locally

Requires Node.js 18+.

```bash
npm install
npm run install-all
npm run dev
```

Open http://localhost:5173 in two browser windows (one normal, one private) to play against yourself. The API runs on port 5000.

Run the test: `npm test`

## Socket events

| Direction | Event | Purpose |
|-----------|-------|---------|
| client → server | `room:create`, `room:join` | create or join a room (acknowledged with `{ ok, code, error }`) |
| client → server | `game:start`, `answer:submit`, `room:reset`, `room:leave` | gameplay and host controls |
| server → client | `room:update` | lobby, players, scores and state |
| server → client | `question:new` | question text and options (no answer) |
| server → client | `question:reveal` | correct option, answer counts, points gained |
| server → client | `game:over` | final ranking |

## Deploy

The server serves the built client when `client/dist` exists, so one service is enough:

```bash
npm run build
npm start        # set PORT if your host requires it
```

Works on Render, Railway or Fly.io (it needs a host that supports WebSockets and a long-running process, so not Vercel/Netlify functions). If you host the client separately, set `VITE_SERVER_URL` for the client build and `CLIENT_URL` for the server.

## Ideas for next steps

- Reconnect to a game in progress after a refresh
- User accounts and a database (MongoDB / PostgreSQL) for the leaderboard
- Host-created custom question sets, or questions loaded from an API
- Per-category leaderboards, sound effects, and a team mode

## License

MIT
