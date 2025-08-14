import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import socket from '../sockets/socket';

const Game = () => {
  const [question, setQuestion] = useState(null);
  const [selected, setSelected] = useState(null);
  const [timer, setTimer] = useState(0);
  const [qNum, setQNum] = useState(0);
  const [total, setTotal] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [correct, setCorrect] = useState(null);
  const [scores, setScores] = useState({});
  const [answerSent, setAnswerSent] = useState(false);
  const [roundOver, setRoundOver] = useState(false);
  const [playerList, setPlayerList] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const navigate = useNavigate();
  const timerRef = useRef();
  const startTimeRef = useRef();
  const roomIdRef = useRef();
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    socket.on('newQuestion', (q) => {
      setQuestion(q);
      setQNum(q.qNum);
      setTotal(q.total);
      setSelected(null);
      setShowResult(false);
      setCorrect(null);
      setAnswerSent(false);
      setRoundOver(false);
      setTimer(q.time);
      startTimeRef.current = Date.now();
      timerRef.current = setInterval(() => {
        setTimer((t) => (t > 0 ? t - 1 : 0));
      }, 1000);
    });
    socket.on('roundResult', ({ correct, scores }) => {
      setShowResult(true);
      setCorrect(correct);
      setScores(scores);
      setRoundOver(true);
      clearInterval(timerRef.current);
    });
    socket.on('gameOver', ({ scores, winner }) => {
      localStorage.setItem('lastScores', JSON.stringify(scores));
      localStorage.setItem('winner', winner);
      localStorage.removeItem('roomId');
      navigate('/results');
    });
    socket.on('playerList', ({ players }) => {
      setPlayerList(players);
    });
    socket.on('chatMessage', (msg) => {
      setChatMessages((prev) => [...prev, msg]);
    });
    return () => {
      socket.off('newQuestion');
      socket.off('roundResult');
      socket.off('gameOver');
      socket.off('playerList');
      socket.off('chatMessage');
      clearInterval(timerRef.current);
    };
  }, [navigate]);

  useEffect(() => {
    const url = new URL(window.location.href);
    let roomId = url.searchParams.get('room');
    if (!roomId) {
      roomId = localStorage.getItem('roomId');
    }
    if (roomId) roomIdRef.current = roomId;
  }, []);

  const handleAnswer = (idx) => {
    if (answerSent || roundOver) return;
    setSelected(idx);
    setAnswerSent(true);
    const timeTaken = Date.now() - startTimeRef.current;
    socket.emit('submitAnswer', {
      roomId: roomIdRef.current,
      answerIndex: idx,
      timeTaken,
      username: user.username,
    });
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    socket.emit('chatMessage', {
      roomId: roomIdRef.current,
      username: user.username,
      message: chatInput.trim(),
    });
    setChatInput('');
  };

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="bg-white/80 dark:bg-gray-900/90 shadow-lg rounded-xl w-full max-w-3xl fade-in slide-up text-center flex flex-col md:flex-row gap-8 px-6 py-8 md:px-10 md:py-12 transition-all duration-300 ease-in-out">
        <div className="flex-1 flex flex-col gap-6">
          {question ? (
            <>
              <div className="mb-2 text-gray-600">Question {qNum} / {total}</div>
              <div className="text-xl font-semibold mb-4">{question.question}</div>
              <div className="mb-4">
                {question.options.map((opt, idx) => (
                  <button
                    key={idx}
                    className={`block w-full text-left px-4 py-2 mb-2 rounded border ${selected === idx ? 'bg-blue-100 border-blue-500' : 'bg-gray-50 border-gray-200'} ${showResult && correct === idx ? 'bg-green-200 border-green-600' : ''}`}
                    disabled={answerSent || roundOver}
                    onClick={() => handleAnswer(idx)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <div className="mb-2">Time left: <span className="font-bold">{timer}s</span></div>
              {showResult && (
                <div className="mt-4">
                  <div className="text-green-700 font-semibold mb-2">Correct answer: {question.options[correct]}</div>
                  <div className="text-blue-700">Scores:</div>
                  <ul className="text-left text-sm mt-1">
                    {Object.entries(scores).map(([pid, score]) => (
                      <li key={pid}>{pid.slice(0, 6)}...: {score}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <div className="text-gray-500">
              Join a game room first to start playing!<br/>
              (Go to the Lobby and join or create a room.)
            </div>
          )}
        </div>
        <div className="w-full md:w-80 flex flex-col gap-6">
          <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 mb-2">
            <div className="font-semibold mb-2 text-gray-700 dark:text-gray-200">Players</div>
            <ul className="text-left text-sm">
              {playerList.length === 0 && <li className="text-gray-400">No players yet</li>}
              {playerList.map((p, i) => (
                <li key={i} className="mb-1">{p}</li>
              ))}
            </ul>
          </div>
          <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 flex flex-col h-64">
            <div className="font-semibold mb-2 text-gray-700 dark:text-gray-200">Room Chat</div>
            <div className="flex-1 overflow-y-auto mb-2 pr-1">
              {chatMessages.length === 0 && <div className="text-gray-400 text-sm">No messages yet</div>}
              {chatMessages.map((msg, i) => (
                <div key={i} className="mb-1 text-sm">
                  <span className="font-bold text-blue-700 dark:text-blue-300">{msg.username}:</span> {msg.message}
                  <span className="ml-2 text-xs text-gray-400">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              ))}
            </div>
            <form onSubmit={handleSendChat} className="flex gap-2 mt-auto">
              <input
                type="text"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                className="flex-1 px-2 py-1 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900"
                placeholder="Type a message..."
                maxLength={200}
              />
              <button type="submit" className="bg-blue-600 text-white px-3 py-1 rounded">Send</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Game; 