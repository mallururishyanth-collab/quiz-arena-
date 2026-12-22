import { useEffect, useState } from 'react';
import { socket } from '../socket';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function Game({ room, question, reveal }) {
  const [choice, setChoice] = useState(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => setChoice(null), [question.index]);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(t);
  }, []);

  const msLeft = reveal ? 0 : Math.max(0, question.endsAt - now);
  const pct = (msLeft / question.totalMs) * 100;

  const pick = (i) => {
    if (choice !== null || reveal) return;
    setChoice(i);
    socket.emit('answer:submit', { choice: i });
  };

  const board = reveal ? reveal.players : [...room.players].sort((a, b) => b.score - a.score);
  const me = board.find((p) => p.id === socket.id);
  const mine = reveal?.players.find((p) => p.id === socket.id);
  const answeredCount = room.players.filter((p) => p.answered).length;

  const cls = (i) => {
    if (!reveal) return choice === i ? 'opt chosen' : 'opt';
    if (i === reveal.correct) return 'opt right';
    if (i === choice) return 'opt wrong';
    return 'opt dim';
  };

  return (
    <div className="game">
      <section className="panel q-panel">
        <div className="q-meta">
          <span>Question {question.index + 1} of {question.total}</span>
          <span>{question.category}</span>
          <span className="secs" aria-live="off">{Math.ceil(msLeft / 1000)}s</span>
        </div>
        <div className="timer" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
          <div className="timer-fill" style={{ width: `${pct}%` }} />
        </div>

        <h1 className="question">{question.text}</h1>

        <div className="opts">
          {question.options.map((text, i) => (
            <button key={i} className={cls(i)} onClick={() => pick(i)} disabled={choice !== null || !!reveal}>
              <span className="letter">{LETTERS[i]}</span>
              <span className="opt-text">{text}</span>
              {reveal && <span className="count">{reveal.counts[i]}</span>}
            </button>
          ))}
        </div>

        <p className="status" role="status">
          {reveal
            ? mine?.correct
              ? `Correct! +${mine.gain} points${mine.streak > 1 ? ` (${mine.streak} in a row)` : ''}`
              : mine?.answered
              ? 'Not this time. Next question coming up.'
              : "Time's up. You didn't answer that one."
            : choice !== null
            ? `Locked in. Waiting for others (${answeredCount}/${room.players.length} answered)`
            : 'Pick an answer. Faster means more points.'}
        </p>
      </section>

      <aside className="panel side">
        <h2>Standings</h2>
        <ol className="standings">
          {board.slice(0, 6).map((p, i) => (
            <li key={p.id} className={p.id === socket.id ? 'me' : ''}>
              <span className="rank">{i + 1}</span>
              <span className="pname">{p.name}</span>
              <span className="pscore">{p.score}</span>
              {reveal && p.gain > 0 && <span className="gain">+{p.gain}</span>}
            </li>
          ))}
        </ol>
        {me && board.findIndex((p) => p.id === socket.id) >= 6 && (
          <p className="muted">You are #{board.findIndex((p) => p.id === socket.id) + 1} with {me.score}</p>
        )}
      </aside>
    </div>
  );
}
