import { useState, useEffect } from 'react';

function format(date) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 5)  return 'just now';
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
}

export default function useRelativeTime(date) {
  const [label, setLabel] = useState(() => (date ? format(date) : null));

  useEffect(() => {
    if (!date) return;
    setLabel(format(date));

    // tick every second for the first minute, then every 30s
    const id = setInterval(() => setLabel(format(date)), 1_000);
    return () => clearInterval(id);
  }, [date]);

  return label;
}
