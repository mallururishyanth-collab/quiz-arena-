import { socket } from '../socket';
import GlobalBoard from './GlobalBoard.jsx';

export default function Final({ room, final, onLeave }) {
  const isHost = room.hostId === socket.id;
  const myRank = final.players.findIndex((p) => p.id === socket.id) + 1;
  const top = final.players[0];

  return (
    <div className="home">
      <section className="panel">
        <h1>{myRank === 1 ? 'You won!' : `${top.name} wins`}</h1>
        <p className="sub">You finished #{myRank} of {final.players.length}.</p>

        <ol className="standings final">
          {final.players.map((p, i) => (
            <li key={p.id} className={p.id === socket.id ? 'me' : ''}>
              <span className="rank">{i + 1}</span>
              <span className="pname">{p.name}</span>
              <span className="pscore">{p.score}</span>
            </li>
          ))}
        </ol>

        <div className="row">
          {isHost ? (
            <button className="btn" onClick={() => socket.emit('room:reset')}>Play again</button>
          ) : (
            <p className="muted">The host can start another round.</p>
          )}
          <button className="btn btn-ghost" onClick={onLeave}>Leave room</button>
        </div>
      </section>
      <GlobalBoard />
    </div>
  );
}
