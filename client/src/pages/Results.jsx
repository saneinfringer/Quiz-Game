import React from 'react';
import { useNavigate } from 'react-router-dom';

const Results = () => {
  const scores = JSON.parse(localStorage.getItem('lastScores') || '{}');
  const winner = localStorage.getItem('winner');
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="bg-white/80 dark:bg-gray-900/90 shadow-lg rounded-xl w-full max-w-md md:max-w-lg fade-in slide-up text-center flex flex-col gap-8 px-6 py-8 md:px-10 md:py-12 transition-all duration-300 ease-in-out">
        <h2 className="text-2xl font-bold mb-4">Results</h2>
        <div className="mb-4 text-green-700 font-semibold">
          Winner: {winner || 'N/A'}
        </div>
        <div className="mb-4">
          <div className="text-blue-700 font-semibold mb-2">Final Scores:</div>
          <ul className="text-left text-sm">
            {Object.entries(scores).map(([username, score]) => (
              <li key={username}>{username}: {score}</li>
            ))}
          </ul>
        </div>
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded mt-4"
          onClick={() => navigate('/lobby')}
        >
          Back to Lobby
        </button>
      </div>
    </div>
  );
};

export default Results; 