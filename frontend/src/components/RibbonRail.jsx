import { formatTime } from '../utils.js';
import { RibbonFlag } from './Icons.jsx';

const ACCENT_COLOR = {
  gold: 'var(--gold)',
  teal: 'var(--teal)',
  rose: 'var(--rose)',
};

export default function RibbonRail({ duration, currentTime, bookmarks, accent = 'gold', onSeek }) {
  const safeDuration = duration || 0;
  const pct = safeDuration ? Math.min(100, (currentTime / safeDuration) * 100) : 0;

  function handleTrackClick(e) {
    if (!safeDuration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    onSeek(ratio * safeDuration);
  }

  return (
    <div className="ribbon-rail">
      <div className="ribbon-track-row">
        <span className="ribbon-time mono">{formatTime(currentTime)}</span>
        <div className="ribbon-track" onClick={handleTrackClick} role="presentation">
          <div className="ribbon-track-line">
            <div className="ribbon-track-fill" style={{ width: `${pct}%` }} />
          </div>
          {bookmarks.map((b) => {
            const left = safeDuration ? Math.min(100, (b.timestamp / safeDuration) * 100) : 0;
            return (
              <button
                key={b.id}
                className="ribbon-flag"
                style={{ left: `${left}%` }}
                title={`${b.name || 'Bookmark'} · ${formatTime(b.timestamp)}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSeek(b.timestamp);
                }}
              >
                <RibbonFlag color={ACCENT_COLOR[accent] || ACCENT_COLOR.gold} />
              </button>
            );
          })}
        </div>
        <span className="ribbon-time end mono">{formatTime(safeDuration)}</span>
      </div>
    </div>
  );
}
