// TODO: Implement Socket.IO game logic here

const Question = require('../models/Question');

const rooms = {}; // { roomId: { players: [socketId, ...], scores: {}, usernames: {}, currentQ: 0, questions: [], answers: {} } }
const NUM_ROUNDS = 5;
const ANSWER_TIME = 10000; // 10 seconds

module.exports = function(io) {
  io.on('connection', (socket) => {
    socket.on('joinRoom', async ({ roomId, username }) => {
      if (!rooms[roomId]) {
        rooms[roomId] = { players: [], scores: {}, usernames: {}, currentQ: 0, questions: [], answers: {} };
      }
      if (rooms[roomId].players.length >= 2) {
        socket.emit('roomFull');
        return;
      }
      rooms[roomId].players.push(socket.id);
      rooms[roomId].scores[socket.id] = 0;
      rooms[roomId].usernames[socket.id] = username;
      socket.join(roomId);
      // Broadcast updated player list
      io.to(roomId).emit('playerList', { players: Object.values(rooms[roomId].usernames) });
      io.to(roomId).emit('playerJoined', { players: rooms[roomId].players.length });
      if (rooms[roomId].players.length === 2) {
        // Fetch random questions
        const questions = await Question.aggregate([{ $sample: { size: NUM_ROUNDS } }]);
        rooms[roomId].questions = questions;
        rooms[roomId].currentQ = 0;
        startRound(roomId);
      }
    });

    // List available rooms (rooms with < 2 players and not in progress)
    socket.on('listRooms', () => {
      const availableRooms = Object.entries(rooms)
        .filter(([roomId, room]) => room.players.length < 2 && room.currentQ === 0)
        .map(([roomId, room]) => ({
          roomId,
          playerCount: room.players.length,
          players: Object.values(room.usernames)
        }));
      socket.emit('roomList', availableRooms);
    });

    // Room chat
    socket.on('chatMessage', ({ roomId, username, message }) => {
      io.to(roomId).emit('chatMessage', { username, message, timestamp: Date.now() });
    });

    socket.on('submitAnswer', ({ roomId, answerIndex, timeTaken, username }) => {
      const room = rooms[roomId];
      if (!room) return;
      room.answers[socket.id] = { answerIndex, timeTaken, username };
      // If both players answered or time's up, score and move to next
      if (Object.keys(room.answers).length === 2) {
        scoreRound(roomId);
      }
    });

    socket.on('disconnect', () => {
      for (const roomId in rooms) {
        const room = rooms[roomId];
        if (room.players.includes(socket.id)) {
          // Remove player from room
          const idx = room.players.indexOf(socket.id);
          if (idx !== -1) room.players.splice(idx, 1);
          delete room.scores[socket.id];
          delete room.usernames[socket.id];
          // Broadcast updated player list
          io.to(roomId).emit('playerList', { players: Object.values(room.usernames) });
          io.to(roomId).emit('playerLeft');
          // If room is empty, delete it
          if (room.players.length === 0) {
            delete rooms[roomId];
          }
        }
      }
    });
  });

  async function startRound(roomId) {
    const room = rooms[roomId];
    if (!room) return;
    if (room.currentQ >= room.questions.length) {
      // Game over
      const scores = {};
      for (const pid of Object.keys(room.scores)) {
        scores[room.usernames[pid]] = room.scores[pid];
      }
      const winner = Object.keys(scores).reduce((a, b) => (scores[a] > scores[b] ? a : b));
      io.to(roomId).emit('gameOver', { scores, winner });
      delete rooms[roomId];
      return;
    }
    room.answers = {};
    const q = room.questions[room.currentQ];
    io.to(roomId).emit('newQuestion', {
      question: q.question,
      options: q.options,
      qNum: room.currentQ + 1,
      total: room.questions.length,
      time: ANSWER_TIME / 1000
    });
    setTimeout(() => {
      scoreRound(roomId);
    }, ANSWER_TIME);
  }

  function scoreRound(roomId) {
    const room = rooms[roomId];
    if (!room) return;
    const q = room.questions[room.currentQ];
    // Debug logs for scoring
    console.log('Scoring round for room:', roomId);
    console.log('Correct answer index:', q.correctAnswerIndex);
    console.log('Player answers:', room.answers);
    // Score: +10 for correct, +bonus for speed (max 10)
    for (const pid of room.players) {
      const ans = room.answers[pid];
      if (ans && ans.answerIndex === q.correctAnswerIndex) {
        const speedBonus = Math.max(0, 10 - Math.floor(ans.timeTaken / 1000));
        room.scores[pid] += 10 + speedBonus;
      }
    }
    const scores = {};
    for (const pid of Object.keys(room.scores)) {
      scores[room.usernames[pid]] = room.scores[pid];
    }
    io.to(roomId).emit('roundResult', {
      correct: q.correctAnswerIndex,
      scores
    });
    room.currentQ++;
    setTimeout(() => {
      startRound(roomId);
    }, 2000);
  }
}; 