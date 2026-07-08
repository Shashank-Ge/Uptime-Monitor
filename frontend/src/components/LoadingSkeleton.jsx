export default function LoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-3">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="bg-zinc-800/50 border border-zinc-700/30 rounded-xl h-14" />
      ))}
    </div>
  );
}
