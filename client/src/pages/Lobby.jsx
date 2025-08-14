import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import socket from '../sockets/socket';

const Lobby = () => {
  const user = JSON.parse(localStorage.getItem('user'));
  const [roomId, setRoomId] = useState('');
  const [status, setStatus] = useState('');
  const [players, setPlayers] = useState(1);
  const [rooms, setRooms] = useState([]);
  const navigate = useNavigate();

  React.useEffect(() => {
    socket.emit('listRooms');
    socket.on('roomList', (roomList) => {
      setRooms(roomList);
    });
    socket.on('playerJoined', ({ players }) => {
      setPlayers(players);
      setStatus(players === 2 ? 'Game starting...' : 'Waiting for another player...');
      if (players === 2) {
        setTimeout(() => navigate(`/game?room=${roomId}`), 1000);
      }
    });
    socket.on('roomFull', () => {
      setStatus('Room is full. Try another code.');
    });
    socket.on('playerLeft', () => {
      setStatus('Other player left. Waiting for new player...');
      setPlayers(1);
    });
    return () => {
      socket.off('roomList');
      socket.off('playerJoined');
      socket.off('roomFull');
      socket.off('playerLeft');
    };
  }, [navigate, roomId]);

  const handleCreate = () => {
    const newRoom = Math.random().toString(36).substring(2, 8).toUpperCase();
    setRoomId(newRoom);
    setStatus('Room created. Waiting for another player...');
    localStorage.setItem('roomId', newRoom);
    socket.emit('joinRoom', { roomId: newRoom, username: user.username });
  };

  const handleJoin = (e) => {
    e.preventDefault();
    if (!roomId) return;
    setStatus('Joining room...');
    localStorage.setItem('roomId', roomId);
    socket.emit('joinRoom', { roomId, username: user.username });
  };

  const handleJoinRoomFromList = (roomIdToJoin) => {
    setRoomId(roomIdToJoin);
    setStatus('Joining room...');
    localStorage.setItem('roomId', roomIdToJoin);
    socket.emit('joinRoom', { roomId: roomIdToJoin, username: user.username });
  };

  const handleRefreshRooms = () => {
    socket.emit('listRooms');
  };

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="bg-white/80 dark:bg-gray-900/90 shadow-lg rounded-xl w-full max-w-xl md:max-w-2xl fade-in slide-up flex flex-col gap-8 px-6 py-8 md:px-10 md:py-12 transition-all duration-300 ease-in-out">
        <h2 className="text-2xl md:text-3xl font-extrabold mb-2 text-center tracking-tight text-gray-800 dark:text-gray-100">Lobby</h2>
        <p className="mb-2 text-lg text-gray-700 dark:text-gray-300">Welcome, <span className="font-semibold">{user?.username}</span></p>
        <div className="mb-4 flex flex-col gap-2">
          <button onClick={handleCreate} className="bg-blue-600 text-white px-4 py-2 rounded mr-2">Create Room</button>
          <button onClick={handleRefreshRooms} className="bg-gray-500 text-white px-4 py-2 rounded w-fit">Refresh Room List</button>
        </div>
        <form onSubmit={handleJoin} className="mb-4 flex flex-col md:flex-row gap-2 items-center">
          <input
            type="text"
            placeholder="Enter Room Code"
            value={roomId}
            onChange={e => setRoomId(e.target.value.toUpperCase())}
            className="border px-3 py-2 rounded mr-2"
            maxLength={6}
          />
          <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded">Join Room</button>
        </form>
        <div className="mb-6">
          <h3 className="font-semibold mb-2 text-lg text-gray-800 dark:text-gray-200">Available Rooms</h3>
          <div className="flex flex-col gap-2">
            {rooms.length === 0 && <div className="text-gray-500">No rooms available. Create one!</div>}
            {rooms.map(room => (
              <div key={room.roomId} className="flex items-center justify-between bg-gray-100 dark:bg-gray-800 rounded px-3 py-2">
                <div>
                  <span className="font-mono font-bold">{room.roomId}</span> &nbsp;
                  <span className="text-sm text-gray-600 dark:text-gray-300">({room.playerCount}/2)</span>
                  <span className="ml-2 text-xs text-gray-500">{room.players.join(', ')}</span>
                </div>
                <button
                  className="bg-blue-500 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm"
                  onClick={() => handleJoinRoomFromList(room.roomId)}
                  disabled={room.playerCount >= 2}
                >
                  Join
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="mb-2">Players in room: {players}/2</div>
        {status && <div className="text-blue-700 font-medium mt-2">{status}</div>}
      </div>
    </div>
  );
};

export default Lobby; 