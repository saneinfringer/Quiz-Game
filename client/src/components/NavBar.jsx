import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const NavBar = () => {
  const user = JSON.parse(localStorage.getItem('user'));
  const navigate = useNavigate();
  const [dark, setDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark';
    }
    return false;
  });

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [dark]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (!user) return null;

  const isAdmin = user.isAdmin === true;

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-white/80 dark:bg-gray-900/90 backdrop-blur-md shadow-lg rounded-b-2xl px-4 py-2 flex items-center justify-between border-b border-gray-200 dark:border-gray-800 transition-all duration-300 ease-in-out">
      <div className="flex items-center gap-6">
        <span className="text-xl md:text-2xl font-extrabold tracking-tight text-blue-700 dark:text-blue-200 select-none">QuizBattle</span>
        <div className="border-l border-gray-300 dark:border-gray-700 h-8 mx-4"></div>
        <div className="flex gap-8 flex-wrap">
          <Link to="/lobby" className="px-3 py-1 mx-2 rounded-xl text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-400">Lobby</Link>
          <Link to="/game" className="px-3 py-1 mx-2 rounded-xl text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-400">Game</Link>
          <Link to="/results" className="px-3 py-1 mx-2 rounded-xl text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-400">Results</Link>
          <Link to="/profile" className="px-3 py-1 mx-2 rounded-xl text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-400">Profile</Link>
          {isAdmin && <Link to="/admin" className="px-3 py-1 mx-2 rounded-xl text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-400">Admin</Link>}
        </div>
      </div>
      <div className="flex items-center gap-2 md:gap-4">
        <span className="font-semibold text-blue-900 dark:text-blue-100 bg-blue-100 dark:bg-blue-900/40 px-3 py-1 rounded-xl text-sm shadow-inner">{user.username}</span>
        <button onClick={handleLogout} className="bg-gradient-to-r from-blue-500 to-green-400 dark:from-blue-700 dark:to-green-600 px-4 py-1.5 rounded-xl text-white font-semibold shadow-md hover:from-green-400 hover:to-blue-500 dark:hover:from-green-600 dark:hover:to-blue-700 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-400">Logout</button>
        <button
          aria-label="Toggle dark mode"
          title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={() => setDark((d) => !d)}
          className="ml-2 w-10 h-10 flex items-center justify-center rounded-full border border-gray-300 dark:border-gray-700 bg-white/60 dark:bg-gray-800 text-xl shadow hover:scale-110 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-yellow-400"
        >
          {dark ? (
            <span role="img" aria-label="Light mode">🌞</span>
          ) : (
            <span role="img" aria-label="Dark mode">🌙</span>
          )}
        </button>
      </div>
    </nav>
  );
};

export default NavBar; 