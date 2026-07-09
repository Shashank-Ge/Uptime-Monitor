export default function LoadingSkeleton() {
  return (
    <div className="bg-zinc-800/30 border border-zinc-700/50 rounded-xl overflow-hidden">
      <div className="animate-pulse">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 px-4 py-4 border-b border-zinc-800/60 last:border-b-0"
          >
            <div className="h-3 bg-zinc-700/50 rounded w-2/5" />
            <div className="h-5 bg-zinc-700/50 rounded w-20" />
            <div className="h-3 bg-zinc-700/50 rounded w-14 ml-auto" />
            <div className="h-3 bg-zinc-700/50 rounded w-10" />
          </div>
        ))}
      </div>
    </div>
  );
}
