import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const POLL_INTERVAL = 30_000; // refresh every 30s

function StatusBadge({ status }) {
  const up = status === 'UP';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
        up ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
      }`}
    >
      <span
        className={`w-2 h-2 rounded-full ${up ? 'bg-green-500' : 'bg-red-500'}`}
      />
      {status ?? 'UNKNOWN'}
    </span>
  );
}

function UrlCard({ item, onDelete }) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <a
          href={item.url}
          target="_blank"
          rel="noreferrer"
          className="text-sm font-medium text-blue-600 hover:underline break-all"
        >
          {item.url}
        </a>
        <button
          onClick={() => onDelete(item._id)}
          className="text-gray-300 hover:text-red-400 transition-colors shrink-0 text-lg leading-none"
          title="Remove"
        >
          ×
        </button>
      </div>

      <StatusBadge status={item.status} />

      <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
        <div>
          <p className="text-gray-400 uppercase tracking-wide text-[10px] mb-0.5">Response time</p>
          <p className="font-medium text-gray-700">
            {item.responseTimeMs != null ? `${item.responseTimeMs} ms` : '—'}
          </p>
        </div>
        <div>
          <p className="text-gray-400 uppercase tracking-wide text-[10px] mb-0.5">Last checked</p>
          <p className="font-medium text-gray-700">
            {item.lastCheckedAt
              ? new Date(item.lastCheckedAt).toLocaleTimeString()
              : '—'}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [urls, setUrls] = useState([]);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchUrls = useCallback(async () => {
    try {
      const { data } = await axios.get('/api/urls');
      setUrls(data);
    } catch {
      // silent background refresh failure
    }
  }, []);

  useEffect(() => {
    fetchUrls();
    const id = setInterval(fetchUrls, POLL_INTERVAL);
    return () => clearInterval(id);
  }, [fetchUrls]);

  const addUrl = async (e) => {
    e.preventDefault();
    setError('');
    const trimmed = input.trim();
    if (!trimmed) return;

    setLoading(true);
    try {
      const { data } = await axios.post('/api/urls', { url: trimmed });
      setUrls((prev) => [data, ...prev]);
      setInput('');
    } catch (err) {
      setError(err.response?.data?.error ?? 'Failed to add URL');
    } finally {
      setLoading(false);
    }
  };

  const deleteUrl = async (id) => {
    try {
      await axios.delete(`/api/urls/${id}`);
      setUrls((prev) => prev.filter((u) => u._id !== id));
    } catch {
      // ignore
    }
  };

  const up = urls.filter((u) => u.status === 'UP').length;
  const down = urls.filter((u) => u.status === 'DOWN').length;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="max-w-3xl mx-auto space-y-8">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Uptime Monitor</h1>
          <p className="text-sm text-gray-500 mt-1">Checks every 60 seconds</p>
        </div>

        {/* Stats */}
        {urls.length > 0 && (
          <div className="flex gap-4">
            <div className="bg-green-50 border border-green-100 rounded-xl px-4 py-3 text-center min-w-[80px]">
              <p className="text-2xl font-bold text-green-600">{up}</p>
              <p className="text-xs text-green-500 mt-0.5">Up</p>
            </div>
            <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-center min-w-[80px]">
              <p className="text-2xl font-bold text-red-500">{down}</p>
              <p className="text-xs text-red-400 mt-0.5">Down</p>
            </div>
          </div>
        )}

        {/* Add URL form */}
        <form onSubmit={addUrl} className="flex gap-2">
          <input
            type="url"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="https://example.com"
            className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors"
          >
            {loading ? 'Adding…' : 'Add URL'}
          </button>
        </form>
        {error && <p className="text-red-500 text-sm -mt-4">{error}</p>}

        {/* Cards */}
        {urls.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-16">
            No URLs yet. Add one above to start monitoring.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {urls.map((item) => (
              <UrlCard key={item._id} item={item} onDelete={deleteUrl} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
