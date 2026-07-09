export default function Header({ total, up, down, avgResponseTime, lastUpdated }) {
  const updatedTime = lastUpdated
    ? lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : null;
  return (
    <div className="border-b border-zinc-800 bg-zinc-900">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-md bg-emerald-500 flex items-center justify-center">
            <span className="text-white text-xs font-bold">U</span>
          </div>
          <div>
            <h1 className="text-sm font-semibold text-white tracking-tight">Uptime Monitor</h1>
            <p className="text-xs text-zinc-500 hidden sm:block">Polling every 60s · auto-refresh every 5s</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <div className="text-right">
            <p className="text-xs text-zinc-400 leading-none">Live</p>
            {updatedTime && (
              <p className="text-[10px] text-zinc-600 mt-0.5 leading-none">
                Last updated: {updatedTime}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Summary bar */}
      <div className="max-w-6xl mx-auto px-6 pb-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Total Services" value={total} />
        <StatCard label="Operational" value={up} accent="emerald" />
        <StatCard label="Degraded" value={down} accent="red" />
        <StatCard
          label="Avg Response"
          value={avgResponseTime != null ? `${avgResponseTime} ms` : '—'}
        />
      </div>
    </div>
  );
}

function StatCard({ label, value, accent }) {
  const color =
    accent === 'emerald'
      ? 'text-emerald-400'
      : accent === 'red'
      ? 'text-red-400'
      : 'text-white';

  return (
    <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-lg px-4 py-3">
      <p className="text-[11px] text-zinc-500 uppercase tracking-widest mb-1">{label}</p>
      <p className={`text-xl font-semibold ${color}`}>{value}</p>
    </div>
  );
}
