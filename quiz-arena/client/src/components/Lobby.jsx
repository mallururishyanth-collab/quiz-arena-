import { useState } from 'react';
import { socket, call } from '../socket';

export default function Lobby({ room, onLeave }) {
  const [error, setError] = useState('');
  const isHost = room.hostId === socket.id;

  const start = async () => {
    const res = await call('game:start');
    if (!res.ok) setError(res.error);
  };

  return (
    <section className="panel lobby">
      <p className="muted">Share this code so friends can join</p>
      <div className="big-code">{room.code}</div>
      <p className="muted">
        {room.settings.category} · {room.settings.count} questions · 15 seconds each
      </p>

      <h2>Players ({room.players.length})</h2>
      <ul className="players">
        {room.players.map((p) => (
          <li key={p.id}>
            {p.name}
            {p.id === room.hostId && <span className="tag">Host</span>}
            {p.id === socket.id && <span className="tag tag-you">You</span>}
          </li>
        ))}
      </ul>

      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        {isHost ? (
          <button className="btn" onClick={start}>Start game</button>
        ) : (
          <p className="muted">Waiting for the host to start…</p>
        )}
        <button className="btn btn-ghost" onClick={onLeave}>Leave room</button>
      </div>
    </section>
  );
}
