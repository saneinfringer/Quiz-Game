import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [role, setRole] = useState('user');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, isAdmin: role === 'admin' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      toast.success('Login successful!');
      if (data.user.isAdmin) {
        navigate('/admin');
      } else {
        navigate('/lobby');
      }
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center">
      <form className="bg-white/80 dark:bg-gray-900/90 shadow-lg rounded-xl w-full max-w-sm md:max-w-md fade-in slide-up flex flex-col gap-6 px-6 py-8 md:px-10 md:py-12 transition-all duration-300 ease-in-out" onSubmit={handleSubmit}>
        <h2 className="text-2xl md:text-3xl font-extrabold mb-2 text-center tracking-tight text-gray-800 dark:text-gray-100">Login</h2>
        {error && <div className="mb-4 text-red-600 text-center">{error}</div>}
        <div className="flex flex-col gap-4">
          <div>
            <label className="block mb-1 text-gray-700 dark:text-gray-300 text-base font-medium">Email</label>
            <input type="email" className="w-full px-4 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-600 transition-all duration-300 ease-in-out text-base leading-relaxed" required value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="block mb-1 text-gray-700 dark:text-gray-300 text-base font-medium">Password</label>
            <input type="password" className="w-full px-4 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-600 transition-all duration-300 ease-in-out text-base leading-relaxed" required value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          <div>
            <span className="block mb-1 text-gray-700 dark:text-gray-300 text-base font-medium">Login as</span>
            <div className="flex gap-6">
              <label className="flex items-center gap-1 text-gray-700 dark:text-gray-300">
                <input type="radio" name="role" value="user" checked={role === 'user'} onChange={() => setRole('user')} className="accent-blue-500" /> User
              </label>
              <label className="flex items-center gap-1 text-gray-700 dark:text-gray-300">
                <input type="radio" name="role" value="admin" checked={role === 'admin'} onChange={() => setRole('admin')} className="accent-pink-500" /> Admin
              </label>
            </div>
          </div>
        </div>
        <button type="submit" className="w-full mt-2 bg-blue-600 dark:bg-blue-700 text-white py-2 rounded-xl hover:bg-blue-700 dark:hover:bg-blue-800 text-base font-semibold shadow-md transition-all duration-300 ease-in-out">Login</button>
        <div className="mt-2 text-center">
          <span className="text-gray-500 dark:text-gray-400">Don't have an account? </span>
          <Link to="/register" className="text-blue-500 dark:text-blue-400 hover:underline transition-all duration-300 ease-in-out">Register</Link>
        </div>
      </form>
    </div>
  );
};

export default Login; 