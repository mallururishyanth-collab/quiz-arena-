import { useEffect, useState } from 'react';

export default function GlobalBoard() {
  const [rows, setRows] = useState(null);

  useEffect(() => {
    fetch('/api/leaderboard').then((r) => r.json()).then(setRows).catch(() => setRows([]));
  }, []);

  return (
    <section className="panel board">
      <h2>All-time leaderboard</h2>
      {!rows ? (
        <p className="muted">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="muted">No games played yet. Finish a game to put your name here.</p>
      ) : (
        <table>
          <thead><tr><th>#</th><th>Player</th><th>Total</th><th>Wins</th><th>Games</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.name}>
                <td>{i + 1}</td><td>{r.name}</td><td>{r.totalScore}</td><td>{r.wins}</td><td>{r.games}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
