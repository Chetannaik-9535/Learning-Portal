import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '../context/UserContext.jsx';
import { api } from '../api.js';
import VideoCard from '../components/VideoCard.jsx';
import { formatTime } from '../utils.js';

export default function Library() {
  const { user } = useUser();
  const [videos, setVideos] = useState([]);
  const [progress, setProgress] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [videosRes, progressRes, bookmarksRes] = await Promise.all([
          api.getVideos(),
          api.getProgress(user.id),
          api.getBookmarks(user.id, ''),
        ]);
        if (cancelled) return;
        setVideos(videosRes.videos);
        setProgress(progressRes.progress);
        setBookmarks(bookmarksRes.bookmarks);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Could not reach the backend API.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [user.id]);

  const videoById = useMemo(() => Object.fromEntries(videos.map((v) => [v.id, v])), [videos]);

  const bookmarkCounts = useMemo(() => {
    const counts = {};
    bookmarks.forEach((b) => {
      counts[b.videoId] = (counts[b.videoId] || 0) + 1;
    });
    return counts;
  }, [bookmarks]);

  const continueWatching = useMemo(
    () =>
      progress
        .filter((p) => !p.completed && videoById[p.videoId] && p.currentTime > 3)
        .slice(0, 8),
    [progress, videoById]
  );

  const categories = useMemo(() => ['All', ...new Set(videos.map((v) => v.category))], [videos]);

  const filtered = useMemo(
    () => (category === 'All' ? videos : videos.filter((v) => v.category === category)),
    [videos, category]
  );

  const totalBookmarks = bookmarks.length;

  if (loading) {
    return (
      <div className="page">
        <p className="empty-state">Loading your library…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <p className="empty-state">
          {error}
          <br />
          Make sure the backend is running on port 4000 (see README).
        </p>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="hero">
        <div>
          <span className="hero-eyebrow">Welcome back</span>
          <h1 className="hero-title">
            {continueWatching.length > 0 ? (
              <>Ready to continue <em>{videoById[continueWatching[0].videoId]?.title}</em>?</>
            ) : (
              <>Find a lesson, drop a bookmark, come back to <em>exactly</em> that moment.</>
            )}
          </h1>
        </div>
        <div className="hero-stat">
          <div className="hero-stat-num mono">{totalBookmarks}</div>
          <div className="hero-stat-label">Bookmarks saved</div>
        </div>
      </div>

      {continueWatching.length > 0 && (
        <section>
          <div className="section-heading">
            <span className="section-title">Continue watching</span>
            <span className="section-count mono">{continueWatching.length}</span>
          </div>
          <div className="rail">
            {continueWatching.map((p) => {
              const video = videoById[p.videoId];
              const pct = video.duration ? Math.min(100, (p.currentTime / video.duration) * 100) : 0;
              return (
                <Link key={p.id} to={`/watch/${video.id}`} className="rail-card">
                  <div className="rail-card-title">{video.title}</div>
                  <div className="rail-card-meta mono">
                    {formatTime(p.currentTime)} of {formatTime(video.duration)}
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section>
        <div className="section-heading">
          <span className="section-title">All lessons</span>
          <span className="section-count mono">{filtered.length}</span>
        </div>
        <div className="filter-row">
          {categories.map((c) => (
            <button
              key={c}
              className={`chip ${category === c ? 'active' : ''}`}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        {filtered.length === 0 ? (
          <p className="empty-state">No lessons in this category yet.</p>
        ) : (
          <div className="course-grid">
            {filtered.map((video) => (
              <VideoCard key={video.id} video={video} bookmarkCount={bookmarkCounts[video.id] || 0} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
