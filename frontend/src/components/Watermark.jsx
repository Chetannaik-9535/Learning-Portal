import { useEffect, useState } from 'react';

// A moving, semi-transparent watermark tied to the signed-in student.
// This does not stop screenshots (no web app can) — its purpose is
// deterrence and traceability: any screenshot or recording carries the
// viewer's name and a timestamp, the same approach services like Udemy
// and corporate LMS platforms use for "protected" video.
export default function Watermark({ label }) {
  const [pos, setPos] = useState({ top: 12, left: 8 });

  useEffect(() => {
    const id = setInterval(() => {
      setPos({
        top: 8 + Math.random() * 78,
        left: 4 + Math.random() * 68,
      });
    }, 4500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="watermark-layer">
      <span className="watermark-text" style={{ top: `${pos.top}%`, left: `${pos.left}%` }}>
        {label}
      </span>
    </div>
  );
}
