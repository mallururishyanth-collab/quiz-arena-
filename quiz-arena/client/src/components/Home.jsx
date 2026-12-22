import { useEffect, useState } from 'react';
import { call } from '../socket';
import GlobalBoard from './GlobalBoard.jsx';

export default function Home({ notice }) {
  const [name, setName] = useState(() => localStorage.getItem('nick') || '');
  const [code, setCode] = useState('');
  const [category, setCategory] = useState('Mixed');
  const [count, setCount] = useState(5);
  const [categories, setCategories] = useState(['Mixed']);
  const [error, setError] = useState(notice);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch('/api/categories').then((r) => r.json()).then(setCategories).catch(() => {});
  }, []);

  const run = async (event, payload) => {
    setBusy(true);
    setError('');
    localStorage.setItem('nick', name.trim());
    const res = await call(event, payload);
    if (!res.ok) setError(res.error);
    setBusy(false);
  };

  return (
    <div className="home">
      <section className="panel">
        <h1>Race your friends to the right answer.</h1>
        <p className="sub">Faster correct answers score more. Streaks add bonus points.</p>

        <label>
          Your nickname
          <input value={name} maxLength={16} onChange={(e) => setName(e.target.value)} placeholder="e.g. Varun" />
        </label>

        {error && <p className="error" role="alert">{error}</p>}

        <div className="split">
          <div className="box">
            <h2>Host a game</h2>
            <label>
              Category
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label>
              Questions
              <select value={count} onChange={(e) => setCount(Number(e.target.value))}>
                {[3, 5, 8, 10].map((n) => <option key={n}>{n}</option>)}
              </select>
            </label>
            <button className="btn" disabled={busy} onClick={() => run('room:create', { name, category, count })}>
              Create room
            </button>
          </div>

          <div className="box">
            <h2>Join a game</h2>
            <label>
              Room code
              <input className="code-input" value={code} maxLength={4} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="ABCD" />
            </label>
            <button className="btn btn-alt" disabled={busy || code.length < 4} onClick={() => run('room:join', { name, code })}>
              Join room
            </button>
          </div>
        </div>
      </section>

      <GlobalBoard />
    </div>
  );
}
