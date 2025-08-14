import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

const AdminPanel = () => {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);
  const [correctAnswerIndex, setCorrectAnswerIndex] = useState(0);
  const [difficulty, setDifficulty] = useState('easy');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({ question: '', options: ['', '', '', ''], correctAnswerIndex: 0, difficulty: 'easy' });
  const [search, setSearch] = useState('');

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/admin/questions');
      const data = await res.json();
      setQuestions(data);
    } catch {
      setQuestions([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const handleOptionChange = (idx, value) => {
    const newOptions = [...options];
    newOptions[idx] = value;
    setOptions(newOptions);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (options.some(opt => !opt)) {
      toast.error('All options are required.');
      return;
    }
    try {
      const res = await fetch('http://localhost:5000/api/admin/add-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, options, correctAnswerIndex: Number(correctAnswerIndex), difficulty })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to add question');
      toast.success('Question added successfully!');
      setQuestion('');
      setOptions(['', '', '', '']);
      setCorrectAnswerIndex(0);
      setDifficulty('easy');
      fetchQuestions();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this question?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/admin/delete-question/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to delete question');
      toast.success('Question deleted successfully!');
      fetchQuestions();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const startEdit = (q) => {
    setEditId(q._id);
    setEditData({
      question: q.question,
      options: [...q.options],
      correctAnswerIndex: q.correctAnswerIndex,
      difficulty: q.difficulty
    });
  };

  const handleEditOptionChange = (idx, value) => {
    const newOptions = [...editData.options];
    newOptions[idx] = value;
    setEditData({ ...editData, options: newOptions });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (editData.options.some(opt => !opt)) {
      toast.error('All options are required.');
      return;
    }
    try {
      const res = await fetch(`http://localhost:5000/api/admin/edit-question/${editId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: editData.question,
          options: editData.options,
          correctAnswerIndex: Number(editData.correctAnswerIndex),
          difficulty: editData.difficulty
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update question');
      toast.success('Question updated successfully!');
      setEditId(null);
      fetchQuestions();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const filteredQuestions = questions.filter(q => {
    const searchText = search.toLowerCase();
    return (
      q.question.toLowerCase().includes(searchText) ||
      q.options.some(opt => opt.toLowerCase().includes(searchText))
    );
  });

  return (
    <div className="flex flex-col min-h-screen items-center justify-center">
      <form className="bg-white/80 dark:bg-gray-900/90 shadow-lg rounded-xl w-full max-w-lg md:max-w-xl mb-8 fade-in slide-up flex flex-col gap-6 px-6 py-8 md:px-10 md:py-12 transition-all duration-300 ease-in-out" onSubmit={handleSubmit}>
        <h2 className="text-2xl md:text-3xl font-extrabold mb-2 text-center tracking-tight text-gray-800 dark:text-gray-100">Admin Panel: Add Question</h2>
        <div className="flex flex-col gap-4">
          <div>
            <label className="block mb-1 text-gray-700 dark:text-gray-300 text-base font-medium">Question</label>
            <input type="text" className="w-full px-4 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-600 transition-all duration-300 ease-in-out text-base leading-relaxed" value={question} onChange={e => setQuestion(e.target.value)} required />
          </div>
          {options.map((opt, idx) => (
            <div key={idx}>
              <label className="block mb-1 text-gray-700 dark:text-gray-300 text-base font-medium">Option {idx + 1}</label>
              <input type="text" className="w-full px-4 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-600 transition-all duration-300 ease-in-out text-base leading-relaxed" value={opt} onChange={e => handleOptionChange(idx, e.target.value)} required />
            </div>
          ))}
          <div>
            <label className="block mb-1 text-gray-700 dark:text-gray-300 text-base font-medium">Correct Answer Index (0-3)</label>
            <input type="number" min="0" max="3" className="w-full px-4 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-600 transition-all duration-300 ease-in-out text-base leading-relaxed" value={correctAnswerIndex} onChange={e => setCorrectAnswerIndex(e.target.value)} required />
          </div>
          <div>
            <label className="block mb-1 text-gray-700 dark:text-gray-300 text-base font-medium">Difficulty</label>
            <select className="w-full px-4 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-600 transition-all duration-300 ease-in-out text-base leading-relaxed" value={difficulty} onChange={e => setDifficulty(e.target.value)}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>
        <button type="submit" className="w-full mt-2 bg-blue-600 dark:bg-blue-700 text-white py-2 rounded-xl hover:bg-blue-700 dark:hover:bg-blue-800 text-base font-semibold shadow-md transition-all duration-300 ease-in-out">Add Question</button>
      </form>
      <div className="bg-white/80 dark:bg-gray-900/90 shadow-lg rounded-xl w-full max-w-2xl md:max-w-3xl fade-in slide-up mt-4 flex flex-col gap-6 px-6 py-8 md:px-10 md:py-12 transition-all duration-300 ease-in-out">
        <h3 className="text-xl md:text-2xl font-bold mb-2 text-center tracking-tight text-gray-800 dark:text-gray-100">All Questions</h3>
        <input type="text" className="w-full px-4 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-600 transition-all duration-300 ease-in-out mb-2 text-base leading-relaxed" placeholder="Search questions or options..." value={search} onChange={e => setSearch(e.target.value)} />
        {loading ? <div>Loading...</div> : (
          <ul className="flex flex-col gap-4">
            {filteredQuestions.map(q => (
              <li key={q._id} className="mb-2 border-b border-gray-400/30 pb-2">
                {editId === q._id ? (
                  <form onSubmit={handleEditSubmit} className="mb-2">
                    <input type="text" className="w-full px-3 py-2 border rounded mb-2" value={editData.question} onChange={e => setEditData({ ...editData, question: e.target.value })} required />
                    {editData.options.map((opt, idx) => (
                      <input
                        key={idx}
                        type="text"
                        className="w-full px-3 py-2 border rounded mb-2"
                        value={opt}
                        onChange={e => handleEditOptionChange(idx, e.target.value)}
                        required
                        placeholder={`Option ${idx + 1}`}
                      />
                    ))}
                    <input type="number" min="0" max="3" className="w-full px-3 py-2 border rounded mb-2" value={editData.correctAnswerIndex} onChange={e => setEditData({ ...editData, correctAnswerIndex: e.target.value })} required />
                    <select className="w-full px-3 py-2 border rounded mb-2" value={editData.difficulty} onChange={e => setEditData({ ...editData, difficulty: e.target.value })}>
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                    <button type="submit" className="bg-green-600 text-white px-3 py-1 rounded text-xs mr-2">Save</button>
                    <button type="button" className="bg-gray-400 text-white px-3 py-1 rounded text-xs" onClick={() => setEditId(null)}>Cancel</button>
                  </form>
                ) : (
                  <>
                    <div className="font-semibold">{q.question}</div>
                    <ul className="ml-4 text-sm mb-1">
                      {q.options.map((opt, idx) => (
                        <li key={idx} className={idx === q.correctAnswerIndex ? 'text-green-700 font-bold' : ''}>
                          {idx + 1}. {opt}
                        </li>
                      ))}
                    </ul>
                    <div className="text-xs text-gray-500 mb-1">Difficulty: {q.difficulty}</div>
                    <button onClick={() => startEdit(q)} className="bg-yellow-500 text-white px-3 py-1 rounded text-xs mr-2">Edit</button>
                    <button onClick={() => handleDelete(q._id)} className="bg-red-600 text-white px-3 py-1 rounded text-xs">Delete</button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default AdminPanel; 