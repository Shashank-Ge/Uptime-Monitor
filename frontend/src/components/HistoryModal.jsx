import { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import ConfirmDialog from './ConfirmDialog';

function StatusBadge({ status }) {
  if (status === 'UP') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
        Operational
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20">
      Down
    </span>
  );
}

function ResponseTime({ ms }) {
  if (ms == null) return <span className="text-zinc-600">—</span>;
  const color = ms < 300 ? 'text-emerald-400' : ms < 800 ? 'text-yellow-400' : 'text-red-400';
  return <span className={`font-mono ${color}`}>{ms} ms</span>;
}

export default function HistoryModal({ urlId, urlLabel, onClose }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [clearLoading, setClearLoading] = useState(false);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await axios.get(`/api/urls/${urlId}/history`);
      setHistory(data);
    } catch {
      setError('Failed to load history.');
    } finally {
      setLoading(false);
    }
  }, [urlId]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleClearConfirm = async () => {
    setClearLoading(true);
    try {
      await axios.delete(`/api/urls/${urlId}/history`);
      setHistory([]);
    } catch {
      // leave history intact if request fails
    } finally {
      setClearLoading(false);
      setShowClearConfirm(false);
    }
  };

  // Close on backdrop click
  const handleBackdrop = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  // Close on Escape — only when the clear confirm dialog is not open
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape' && !showClearConfirm) onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose, showClearConfirm]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
      onClick={handleBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-title"
    >
      <div className="bg-zinc-900 border border-zinc-700/60 rounded-xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between px-5 py-4 border-b border-zinc-800">
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-widest mb-0.5">Check History</p>
            <p id="history-title" className="text-sm text-zinc-200 font-mono break-all">{urlLabel}</p>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-200 transition-colors text-xl leading-none ml-4 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 rounded"
            aria-label="Close history modal"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1">
          {loading && (
            <div className="flex items-center justify-center py-16 gap-2 text-zinc-500 text-sm">
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Loading history…
            </div>
          )}

          {!loading && error && (
            <div className="flex items-center justify-center py-16 text-red-400 text-sm">
              {error}
            </div>
          )}

          {!loading && !error && history.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 gap-2">
              <p className="text-sm text-zinc-500">No checks recorded yet</p>
              <p className="text-xs text-zinc-600">History will appear after the first monitoring cycle</p>
            </div>
          )}

          {!loading && !error && history.length > 0 && (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-zinc-800">
                  {['Checked At', 'Status', 'HTTP Code', 'Response Time'].map((h) => (
                    <th
                      key={h}
                      className="py-3 px-4 text-[11px] text-zinc-600 uppercase tracking-widest font-medium"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {history.map((check) => (
                  <tr key={check._id} className="border-b border-zinc-800/60 hover:bg-zinc-800/20 transition-colors">
                    <td className="py-3 px-4 text-xs text-zinc-400 whitespace-nowrap">
                      {new Date(check.checkedAt).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusBadge status={check.status} />
                    </td>
                    <td className="py-3 px-4 text-sm font-mono whitespace-nowrap">
                      {(() => {
                        const code = check.httpStatusCode;
                        if (code == null) return <span className="text-zinc-600">—</span>;
                        const color = code >= 500 ? 'text-red-400' : code >= 400 ? 'text-yellow-400' : 'text-zinc-400';
                        return <span className={color}>{code}</span>;
                      })()}
                    </td>
                    <td className="py-3 px-4 text-sm whitespace-nowrap">
                      <ResponseTime ms={check.responseTimeMs} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-zinc-800 flex items-center justify-between">
          <button
            onClick={() => setShowClearConfirm(true)}
            disabled={loading || history.length === 0}
            className="text-xs text-zinc-600 hover:text-red-400 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Clear History
          </button>
          <span className="text-xs text-zinc-600">
            {!loading && history.length > 0
              ? `Showing last ${history.length} check${history.length !== 1 ? 's' : ''}`
              : ''}
          </span>
        </div>
      </div>

      {showClearConfirm && (
        <ConfirmDialog
          title="Clear History"
          message={`This will permanently delete all stored health check records for this monitored service.\n\nThe monitored service itself will NOT be deleted and monitoring will continue normally.\n\nThis action cannot be undone.`}
          confirmLabel="Clear History"
          onConfirm={handleClearConfirm}
          onCancel={() => setShowClearConfirm(false)}
          loading={clearLoading}
          zIndex="z-[60]"
        />
      )}
    </div>
  );
}
