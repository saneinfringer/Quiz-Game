import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Lobby from './pages/Lobby';
import Game from './pages/Game';
import Results from './pages/Results';
import AdminPanel from './pages/AdminPanel';
import Profile from './pages/Profile';
import NavBar from './components/NavBar';
import { Toaster } from 'react-hot-toast';

function App() {
  const user = JSON.parse(localStorage.getItem('user'));

  function RequireAdmin({ children }) {
    if (!user || !user.isAdmin) {
      return <Navigate to="/lobby" />;
    }
    return children;
  }

  return (
    <Router>
      <Toaster position="top-center" />
      {user && <NavBar />}
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/lobby" element={<Lobby />} />
        <Route path="/game" element={<Game />} />
        <Route path="/results" element={<Results />} />
        <Route path="/admin" element={<RequireAdmin><AdminPanel /></RequireAdmin>} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </Router>
  );
}

export default App;
