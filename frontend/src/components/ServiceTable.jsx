import { useState } from 'react';
import HistoryModal from './HistoryModal';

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

function ResponseTime({ ms }) {
  if (ms == null) return <span className="text-zinc-600">—</span>;
  const color = ms < 300 ? 'text-emerald-400' : ms < 800 ? 'text-yellow-400' : 'text-red-400';
  return <span className={`font-mono ${color}`}>{ms} ms</span>;
}

function ServiceRow({ item, onDelete, onHistory }) {
  const lastChecked = item.lastCheckedAt
    ? new Date(item.lastCheckedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : '—';

  return (
    <tr className="border-b border-zinc-800 hover:bg-zinc-800/30 transition-colors group">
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
        <StatusBadge status={item.status} />
      </td>
      <td className="py-3.5 px-4 text-sm whitespace-nowrap">
        <ResponseTime ms={item.responseTimeMs} />
      </td>
      <td className="py-3.5 px-4 text-sm text-zinc-500 font-mono whitespace-nowrap">
        {item.httpStatusCode ?? '—'}
      </td>
      <td className="py-3.5 px-4 text-xs text-zinc-500 whitespace-nowrap">
        {lastChecked}
      </td>
      <td className="py-3.5 px-4 text-right whitespace-nowrap">
        <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onHistory(item)}
            className="text-xs text-zinc-400 hover:text-zinc-100 transition-colors"
            title="View history"
          >
            History
          </button>
          <button
            onClick={() => onDelete(item._id)}
            className="text-zinc-700 hover:text-red-400 transition-colors text-lg leading-none"
            title="Remove"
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

  if (urls.length === 0) {
    return (
      <div className="bg-zinc-800/30 border border-zinc-700/50 rounded-xl flex flex-col items-center justify-center py-20 gap-3">
        <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-600 text-xl">
          ○
        </div>
        <p className="text-sm text-zinc-500 font-medium">No services monitored yet</p>
        <p className="text-xs text-zinc-600">Add a URL above to start monitoring</p>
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
              {urls.map((item) => (
                <ServiceRow
                  key={item._id}
                  item={item}
                  onDelete={onDelete}
                  onHistory={setHistoryTarget}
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
    </>
  );
}
