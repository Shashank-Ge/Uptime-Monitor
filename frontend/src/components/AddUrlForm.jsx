import { useState } from 'react';
import axios from 'axios';

export default function AddUrlForm({ onAdded }) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    const trimmed = input.trim();
    if (!trimmed) return;

    setLoading(true);
    try {
      const { data } = await axios.post('/api/urls', { url: trimmed });
      onAdded(data);
      setInput('');
      setSuccess(`${trimmed} added successfully.`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error ?? 'Failed to add URL. Check the address and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-5">
      <p className="text-xs text-zinc-400 uppercase tracking-widest mb-3">Add Service</p>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="url"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="https://api.example.com/health"
          aria-label="Service URL to monitor"
          required
          className="flex-1 bg-zinc-900 border border-zinc-700 text-sm text-zinc-100 placeholder-zinc-600 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors whitespace-nowrap"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Adding…
            </span>
          ) : (
            '+ Add'
          )}
        </button>
      </form>
      {error && (
        <p className="mt-2 text-xs text-red-400 flex items-center gap-1">
          <span>⚠</span> {error}
        </p>
      )}
      {success && (
        <p className="mt-2 text-xs text-emerald-400 flex items-center gap-1">
          <span>✓</span> {success}
        </p>
      )}
    </div>
  );
}
