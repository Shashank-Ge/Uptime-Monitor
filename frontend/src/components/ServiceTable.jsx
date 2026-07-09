import { useState } from 'react';
import axios from 'axios';
import HistoryModal from './HistoryModal';
import ConfirmDialog from './ConfirmDialog';
import useRelativeTime from '../hooks/useRelativeTime';

function sortUrls(urls) {
  const priority = (u) => {
    if (u.status === 'DOWN') return 0;
    if (u.responseTimeMs != null && u.responseTimeMs >= 800) return 1;
    return 2;
  };
  return [...urls].sort((a, b) => {
    const pd = priority(a) - priority(b);
    if (pd !== 0) return pd;
    // within same category, newest check first
    const ta = a.lastCheckedAt ? new Date(a.lastCheckedAt).getTime() : 0;
    const tb = b.lastCheckedAt ? new Date(b.lastCheckedAt).getTime() : 0;
    return tb - ta;
  });
}

function StatusBadge({ status }) {
  if (status === 'UP') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
        <span className="relative flex h-1.5 w-1.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
        </span>
        Operational
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20">
      <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
      Down
    </span>
  );
}

function HttpCode({ code }) {
  if (code == null) return <span className="text-zinc-600">—</span>;
  const color =
    code >= 500 ? 'text-red-400' :
    code >= 400 ? 'text-yellow-400' :
    'text-zinc-400';
  return <span className={`font-mono ${color}`}>{code}</span>;
}

function ResponseTime({ ms }) {
  if (ms == null) return <span className="text-zinc-600">—</span>;
  const color = ms < 300 ? 'text-emerald-400' : ms < 800 ? 'text-yellow-400' : 'text-red-400';
  return <span className={`font-mono ${color}`}>{ms} ms</span>;
}

function ServiceRow({ item, onDeleteConfirmed, onHistory, historyLoading }) {
  const lastChecked = item.lastCheckedAt
    ? new Date(item.lastCheckedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : '—';

  const relativeTime = useRelativeTime(item.lastCheckedAt);
  const isLoadingHistory = historyLoading === item._id;

  return (
    <tr className="border-b border-zinc-800 last:border-b-0 hover:bg-zinc-800/30 transition-colors group">
      <td className="py-3.5 px-4">
        <a
          href={item.url}
          target="_blank"
          rel="noreferrer"
          className="text-sm text-zinc-200 hover:text-emerald-400 transition-colors font-mono break-all"
        >
          {item.url}
        </a>
      </td>
      <td className="py-3.5 px-4 whitespace-nowrap">
        <div className="flex flex-col gap-1">
          <StatusBadge status={item.status} />
          {relativeTime && (
            <span className="text-[11px] text-zinc-600 pl-0.5">{relativeTime}</span>
          )}
        </div>
      </td>
      <td className="py-3.5 px-4 text-sm whitespace-nowrap">
        <ResponseTime ms={item.responseTimeMs} />
      </td>
      <td className="py-3.5 px-4 text-sm whitespace-nowrap">
        <HttpCode code={item.httpStatusCode} />
      </td>
      <td className="py-3.5 px-4 text-xs text-zinc-500 whitespace-nowrap">
        {lastChecked}
      </td>
      <td className="py-3.5 px-4 text-right whitespace-nowrap">
        <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onHistory(item)}
            disabled={isLoadingHistory}
            aria-label={`View history for ${item.url}`}
            className="text-xs text-zinc-400 hover:text-zinc-100 transition-colors disabled:opacity-40 flex items-center gap-1"
          >
            {isLoadingHistory ? (
              <>
                <svg className="animate-spin w-3 h-3" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Loading…
              </>
            ) : (
              'History'
            )}
          </button>
          <button
            onClick={() => onDeleteConfirmed(item)}
            aria-label={`Delete ${item.url}`}
            className="text-zinc-700 hover:text-red-400 transition-colors text-lg leading-none"
          >
            ×
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function ServiceTable({ urls, onDelete }) {
  const [historyTarget, setHistoryTarget] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(null); // stores _id while opening
  const [deleteTarget, setDeleteTarget] = useState(null);     // item pending confirmation
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleHistoryOpen = (item) => {
    setHistoryLoading(item._id);
    // Small delay so the spinner is visible before modal mounts
    setTimeout(() => {
      setHistoryLoading(null);
      setHistoryTarget(item);
    }, 150);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await axios.delete(`/api/urls/${deleteTarget._id}`);
      onDelete(deleteTarget._id);
    } catch {
      // ignore — row stays if delete fails
    } finally {
      setDeleteLoading(false);
      setDeleteTarget(null);
    }
  };

  if (urls.length === 0) {
    return (
      <div className="bg-zinc-800/30 border border-zinc-700/50 rounded-xl flex flex-col items-center justify-center py-20 gap-2">
        <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center mb-1">
          <svg className="w-4 h-4 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m0 3.75h.008v.008H12v-.008zm9-3.75a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-sm text-zinc-400 font-medium">No services are being monitored yet</p>
        <p className="text-xs text-zinc-600">Add your first endpoint above to begin monitoring</p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-zinc-800/30 border border-zinc-700/50 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-zinc-800">
                {['Endpoint', 'Status', 'Response Time', 'HTTP Code', 'Last Checked', ''].map((h) => (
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
              {sortUrls(urls).map((item) => (
                <ServiceRow
                  key={item._id}
                  item={item}
                  onDeleteConfirmed={setDeleteTarget}
                  onHistory={handleHistoryOpen}
                  historyLoading={historyLoading}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {historyTarget && (
        <HistoryModal
          urlId={historyTarget._id}
          urlLabel={historyTarget.url}
          onClose={() => setHistoryTarget(null)}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete Service"
          message={`Are you sure you want to stop monitoring ${deleteTarget.url}?`}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
          loading={deleteLoading}
        />
      )}
    </>
  );
}
