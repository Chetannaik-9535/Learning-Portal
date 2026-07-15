import { Link } from 'react-router-dom';
import { formatTime } from '../utils.js';
import { RibbonFlag } from './Icons.jsx';

export default function VideoCard({ video, bookmarkCount = 0 }) {
  const accent = video.accent || 'gold';
  return (
    <Link to={`/watch/${video.id}`} className="course-card">
      <span className={`course-spine ${accent}`} />
      <span className={`course-category ${accent}`}>{video.category}</span>
      <h3 className="course-title">{video.title}</h3>
      <p className="course-desc">{video.description}</p>
      <div className="course-foot">
        <span className="course-duration mono">{formatTime(video.duration)}</span>
        {bookmarkCount > 0 && (
          <span className="course-bookmark-count">
            <RibbonFlag />
            {bookmarkCount}
          </span>
        )}
      </div>
    </Link>
  );
}
