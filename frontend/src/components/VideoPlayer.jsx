import { useEffect, useRef, useState } from 'react';
import RibbonRail from './RibbonRail.jsx';
import Watermark from './Watermark.jsx';
import { IconShield } from './Icons.jsx';

export default function VideoPlayer({
  videoRef,
  video,
  userLabel,
  bookmarks,
  currentTime,
  duration,
  onTimeUpdate,
  onDurationChange,
  onSeek,
}) {
  const [toast, setToast] = useState('');
  const [pausedByBlur, setPausedByBlur] = useState(false);
  const toastTimer = useRef(null);

  function showToast(message) {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3200);
  }

  // --- Screenshot / capture deterrence -------------------------------
  useEffect(() => {
    function handleVisibility() {
      const el = videoRef.current;
      if (document.hidden) {
        if (el && !el.paused) {
          el.pause();
          setPausedByBlur(true);
        }
      } else if (pausedByBlur) {
        showToast('Playback paused while this tab was inactive');
        setPausedByBlur(false);
      }
    }

    function handleKeyUp(e) {
      if (e.key === 'PrintScreen') {
        showToast("Screenshots aren't supported for protected lessons");
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText('').catch(() => {});
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('keyup', handleKeyUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pausedByBlur]);

  function handleSeek(time) {
    const el = videoRef.current;
    if (el) {
      el.currentTime = time;
    }
    onSeek(time);
  }

  return (
    <div className="player-wrap">
      <div
        className="player-media"
        onContextMenu={(e) => e.preventDefault()}
      >
        <video
          ref={videoRef}
          src={video.src}
          controls
          controlsList="nodownload noremoteplayback"
          disablePictureInPicture
          onTimeUpdate={(e) => onTimeUpdate(e.target.currentTime)}
          onLoadedMetadata={(e) => onDurationChange(e.target.duration)}
        />
        <Watermark label={`${userLabel} · ${new Date().toLocaleDateString()}`} />
        {toast && <div className="toast">{toast}</div>}
      </div>

      <RibbonRail
        duration={duration || video.duration}
        currentTime={currentTime}
        bookmarks={bookmarks}
        accent={video.accent}
        onSeek={handleSeek}
      />

      <div className="player-info">
        <span className="player-category">{video.category}</span>
        <h1 className="player-title">{video.title}</h1>
        <p className="player-instructor">Taught by {video.instructor}</p>
        <p className="player-desc">{video.description}</p>
      </div>

      <div className="protect-note">
        <IconShield />
        <span>
          This lesson deters casual screenshots and screen sharing — a watermark tied to your name drifts
          across the video, playback pauses when the tab loses focus, right-click and download are disabled,
          and screenshot key presses trigger a warning. No browser can block OS-level screen capture entirely,
          so treat this as a deterrent, not a guarantee — see the README for details.
        </span>
      </div>
    </div>
  );
}
