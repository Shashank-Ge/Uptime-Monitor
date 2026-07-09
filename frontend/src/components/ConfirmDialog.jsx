import { useEffect } from 'react';

export default function ConfirmDialog({ title, message, onConfirm, onCancel, loading, confirmLabel = 'Delete', zIndex = 'z-50' }) {
  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape' && !loading) onCancel(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onCancel, loading]);

  const handleBackdrop = (e) => {
    if (e.target === e.currentTarget && !loading) onCancel();
  };

  // Split message on \n for proper line rendering
  const lines = message.split('\n').filter((l) => l.trim() !== '');

  return (
    <div
      className={`fixed inset-0 ${zIndex} flex items-center justify-center bg-black/70 px-4`}
      onClick={handleBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
    >
      <div className="bg-zinc-900 border border-zinc-700/60 rounded-xl w-full max-w-sm shadow-2xl p-6 flex flex-col gap-5">
        <div>
          <p id="confirm-title" className="text-sm font-medium text-zinc-100 mb-2">{title}</p>
          <div className="flex flex-col gap-1.5">
            {lines.map((line, i) => (
              <p key={i} className="text-xs text-zinc-400">{line}</p>
            ))}
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-100 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-4 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-500 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-400"
          >
            {loading ? (
              <>
                <svg className="animate-spin w-3 h-3" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Working…
              </>
            ) : (
              confirmLabel
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
