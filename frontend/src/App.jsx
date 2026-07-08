import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Header from './components/Header';
import AddUrlForm from './components/AddUrlForm';
import ServiceTable from './components/ServiceTable';
import LoadingSkeleton from './components/LoadingSkeleton';

const POLL_INTERVAL = 5_000;

export default function App() {
  const [urls, setUrls] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);

  const fetchUrls = useCallback(async () => {
    try {
      const { data } = await axios.get('/api/urls');
      setUrls(data);
    } catch {
      // silent background refresh failure
    } finally {
      setInitialLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUrls();
    const id = setInterval(fetchUrls, POLL_INTERVAL);
    return () => clearInterval(id);
  }, [fetchUrls]);

  const handleAdded = (newUrl) => {
    setUrls((prev) => [newUrl, ...prev]);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/urls/${id}`);
      setUrls((prev) => prev.filter((u) => u._id !== id));
    } catch {
      // ignore
    }
  };

  const up = urls.filter((u) => u.status === 'UP').length;
  const down = urls.filter((u) => u.status === 'DOWN').length;
  const responseTimes = urls.map((u) => u.responseTimeMs).filter((t) => t != null);
  const avgResponseTime =
    responseTimes.length > 0
      ? Math.round(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length)
      : null;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Header
        total={urls.length}
        up={up}
        down={down}
        avgResponseTime={avgResponseTime}
      />

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        <AddUrlForm onAdded={handleAdded} />

        {initialLoading ? (
          <LoadingSkeleton />
        ) : (
          <ServiceTable urls={urls} onDelete={handleDelete} />
        )}
      </main>
    </div>
  );
}
