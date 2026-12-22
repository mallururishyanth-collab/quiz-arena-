import { useEffect, useState } from 'react';
import { socket } from './socket';
import Home from './components/Home.jsx';
import Lobby from './components/Lobby.jsx';
import Game from './components/Game.jsx';
import Final from './components/Final.jsx';

export default function App() {
  const [room, setRoom] = useState(null);
  const [question, setQuestion] = useState(null);
  const [reveal, setReveal] = useState(null);
  const [final, setFinal] = useState(null);
  const [notice, setNotice] = useState('');

  const resetGame = () => {
    setQuestion(null);
    setReveal(null);
    setFinal(null);
  };

  useEffect(() => {
    const onUpdate = (r) => {
      setRoom(r);
      if (r.state === 'lobby') resetGame();
    };
    const onQuestion = (q) => {
      setQuestion({ ...q, endsAt: Date.now() + q.endsIn });
      setReveal(null);
    };
    const onDisconnect = () => {
      setRoom(null);
      resetGame();
      setNotice('Connection lost. Create or join a room to play again.');
    };

    socket.on('room:update', onUpdate);
    socket.on('question:new', onQuestion);
    socket.on('question:reveal', setReveal);
    socket.on('game:over', setFinal);
    socket.on('disconnect', onDisconnect);
    return () => {
      socket.off('room:update', onUpdate);
      socket.off('question:new', onQuestion);
      socket.off('question:reveal', setReveal);
      socket.off('game:over', setFinal);
      socket.off('disconnect', onDisconnect);
    };
  }, []);

  const leave = () => {
    socket.emit('room:leave');
    setRoom(null);
    resetGame();
    setNotice('');
  };

  let screen;
  if (!room) screen = <Home notice={notice} />;
  else if (room.state === 'lobby') screen = <Lobby room={room} onLeave={leave} />;
  else if (room.state === 'finished' && final) screen = <Final room={room} final={final} onLeave={leave} />;
  else if (question) screen = <Game room={room} question={question} reveal={reveal} />;
  else screen = <p className="center">Loading…</p>;

  return (
    <div className="shell">
      <header className="top">
        <span className="logo">Quiz Arena</span>
        {room && <span className="code-pill">Room {room.code}</span>}
      </header>
      {screen}
    </div>
  );
}
