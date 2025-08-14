import React, { useEffect, useState } from 'react';

const Profile = () => {
  // Parse user only once
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')));
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!user?.id) return;
    setLoading(true);
    setError('');
    fetch(`http://localhost:5000/api/auth/profile/${user.id}`)
      .then(res => res.json().then(data => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) throw new Error(data.message || 'Failed to fetch profile');
        setStats(data);
        setForm({ username: data.username, email: data.email, password: '' });
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [user?.id]);

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleEdit = () => {
    setEditMode(true);
    setSuccess('');
    setError('');
  };

  const handleCancel = () => {
    setEditMode(false);
    setForm({ username: stats.username, email: stats.email, password: '' });
    setSuccess('');
    setError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`http://localhost:5000/api/auth/profile/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update profile');
      setStats(s => ({ ...s, username: form.username, email: form.email }));
      setUser(u => ({ ...u, username: form.username, email: form.email }));
      localStorage.setItem('user', JSON.stringify({ ...user, username: form.username, email: form.email }));
      setEditMode(false);
      setSuccess('Profile updated successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <div className="flex min-h-screen items-center justify-center">Not logged in.</div>;

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="bg-white/80 dark:bg-gray-900/90 shadow-lg rounded-xl w-full max-w-md md:max-w-lg fade-in slide-up text-center flex flex-col gap-8 px-6 py-8 md:px-10 md:py-12 transition-all duration-300 ease-in-out">
        <h2 className="text-2xl font-bold mb-4">Profile</h2>
        {loading ? <div>Loading...</div> : error ? <div className="text-red-600">{error}</div> : stats && (
          <>
            {editMode ? (
              <form onSubmit={handleSave} className="flex flex-col gap-4 items-center">
                <div className="w-full">
                  <label className="block text-left font-semibold mb-1">Username</label>
                  <input
                    type="text"
                    name="username"
                    value={form.username}
                    onChange={handleChange}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900"
                    required
                  />
                </div>
                <div className="w-full">
                  <label className="block text-left font-semibold mb-1">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900"
                    required
                  />
                </div>
                <div className="w-full">
                  <label className="block text-left font-semibold mb-1">Password <span className="text-xs text-gray-400">(leave blank to keep unchanged)</span></label>
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900"
                  />
                </div>
                <div className="flex gap-2 mt-2">
                  <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded">Save</button>
                  <button type="button" className="bg-gray-500 text-white px-4 py-2 rounded" onClick={handleCancel}>Cancel</button>
                </div>
              </form>
            ) : (
              <>
                <div className="mb-2 font-semibold">Username: {stats.username}</div>
                <div className="mb-2">Email: {stats.email}</div>
                <div className="mb-2">Wins: <span className="font-bold text-green-700">{stats.wins}</span></div>
                <div className="mb-2">Losses: <span className="font-bold text-red-700">{stats.losses}</span></div>
                <div className="mb-2">Total Games: <span className="font-bold">{stats.totalGames}</span></div>
                <button className="bg-blue-600 text-white px-4 py-2 rounded mt-2" onClick={handleEdit}>Edit Profile</button>
              </>
            )}
            {success && <div className="text-green-700 font-medium mt-2">{success}</div>}
            {error && <div className="text-red-600 font-medium mt-2">{error}</div>}
          </>
        )}
      </div>
    </div>
  );
};

export default Profile; 