import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useUser } from '../context/UserContext.jsx';
import { api } from '../api.js';
import VideoPlayer from '../components/VideoPlayer.jsx';
import BookmarkPanel from '../components/BookmarkPanel.jsx';
import { IconArrowLeft } from '../components/Icons.jsx';

export default function Watch() {
  const { videoId } = useParams();
  const { user } = useUser();
  const videoRef = useRef(null);
  const lastSavedRef = useRef(0);

  const [video, setVideo] = useState(null);
  const [bookmarks, setBookmarks] = useState([]);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [videoRes, bookmarksRes] = await Promise.all([
          api.getVideo(videoId),
          api.getBookmarks(user.id, videoId),
        ]);
        if (cancelled) return;
        setVideo(videoRes.video);
        setBookmarks(bookmarksRes.bookmarks);

        // Resume from saved progress, if any.
        const progressRes = await api.getProgress(user.id);
        const saved = progressRes.progress.find((p) => p.videoId === videoId);
        if (saved && videoRef.current) {
          videoRef.current.currentTime = saved.currentTime;
          setCurrentTime(saved.currentTime);
        }
      } catch (err) {
        if (!cancelled) setError(err.message || 'Could not load this lesson.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId, user.id]);

  const saveProgress = useCallback(
    (time, total) => {
      api
        .saveProgress({ userId: user.id, videoId, currentTime: time, duration: total })
        .catch(() => {});
    },
    [user.id, videoId]
  );

  function handleTimeUpdate(time) {
    setCurrentTime(time);
    if (Math.abs(time - lastSavedRef.current) >= 5) {
      lastSavedRef.current = time;
      saveProgress(time, duration || video?.duration);
    }
  }

  // Save one last time when leaving the page.
  useEffect(() => {
    return () => {
      if (videoRef.current) {
        saveProgress(videoRef.current.currentTime, duration || video?.duration);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleAddBookmark(time) {
    const { bookmark } = await api.createBookmark({
      userId: user.id,
      videoId,
      timestamp: time,
      name: '',
    });
    setBookmarks((prev) => [...prev, bookmark].sort((a, b) => a.timestamp - b.timestamp));
  }

  async function handleUpdateBookmark(id, patch) {
    const { bookmark } = await api.updateBookmark(id, patch);
    setBookmarks((prev) => prev.map((b) => (b.id === id ? bookmark : b)));
  }

  async function handleDeleteBookmark(id) {
    await api.deleteBookmark(id);
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
  }

  function handleSeek(time) {
    setCurrentTime(time);
    if (videoRef.current) videoRef.current.play().catch(() => {});
  }

  if (loading) {
    return (
      <div className="page">
        <p className="empty-state">Loading lesson…</p>
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="page">
        <p className="empty-state">{error || 'Lesson not found.'}</p>
      </div>
    );
  }

  return (
    <div className="page">
      <Link to="/library" className="back-link">
        <IconArrowLeft /> Back to library
      </Link>
      <div className="watch-layout">
        <VideoPlayer
          videoRef={videoRef}
          video={video}
          userLabel={user.name}
          bookmarks={bookmarks}
          currentTime={currentTime}
          duration={duration}
          onTimeUpdate={handleTimeUpdate}
          onDurationChange={setDuration}
          onSeek={handleSeek}
        />
        <BookmarkPanel
          bookmarks={bookmarks}
          currentTime={currentTime}
          accent={video.accent}
          onAdd={handleAddBookmark}
          onSeek={handleSeek}
          onUpdate={handleUpdateBookmark}
          onDelete={handleDeleteBookmark}
        />
      </div>
    </div>
  );
}
