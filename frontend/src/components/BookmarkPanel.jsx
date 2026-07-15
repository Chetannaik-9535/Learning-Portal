import { useState } from 'react';
import { formatTime } from '../utils.js';
import { RibbonFlag, IconPlus, IconEdit, IconTrash, IconCheck, IconClose } from './Icons.jsx';

const ACCENT_COLOR = {
  gold: 'var(--gold)',
  teal: 'var(--teal)',
  rose: 'var(--rose)',
};

export default function BookmarkPanel({
  bookmarks,
  currentTime,
  accent = 'gold',
  onAdd,
  onSeek,
  onUpdate,
  onDelete,
}) {
  const [editingId, setEditingId] = useState(null);
  const [draftName, setDraftName] = useState('');
  const [adding, setAdding] = useState(false);

  function startEdit(bookmark) {
    setEditingId(bookmark.id);
    setDraftName(bookmark.name || '');
  }

  function saveEdit(id) {
    onUpdate(id, { name: draftName.trim() });
    setEditingId(null);
  }

  async function handleAdd() {
    setAdding(true);
    try {
      await onAdd(currentTime);
    } finally {
      setAdding(false);
    }
  }

  return (
    <aside className="bookmark-panel">
      <div className="bookmark-panel-head">
        <span className="bookmark-panel-title">Bookmarks</span>
      </div>
      <p className="bookmark-panel-sub">
        {bookmarks.length === 0 ? 'None yet for this lesson' : `${bookmarks.length} saved for this lesson`}
      </p>

      <button className="add-bookmark-btn" onClick={handleAdd} disabled={adding}>
        <IconPlus />
        {adding ? 'Adding…' : `Bookmark at ${formatTime(currentTime)}`}
      </button>

      {bookmarks.length === 0 ? (
        <p className="bookmark-empty">
          Play the lesson and tap "Bookmark at {formatTime(currentTime)}" to save this exact moment. You can
          add as many as you like.
        </p>
      ) : (
        <ul className="bookmark-list">
          {bookmarks.map((b) => (
            <li key={b.id} className="bookmark-item">
              <span className="bookmark-flag-icon">
                <RibbonFlag color={ACCENT_COLOR[accent] || ACCENT_COLOR.gold} />
              </span>

              {editingId === b.id ? (
                <div className="bookmark-edit-row">
                  <input
                    autoFocus
                    value={draftName}
                    placeholder="Bookmark name"
                    onChange={(e) => setDraftName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEdit(b.id);
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                  />
                  <button className="icon-btn" title="Save" onClick={() => saveEdit(b.id)}>
                    <IconCheck />
                  </button>
                  <button className="icon-btn" title="Cancel" onClick={() => setEditingId(null)}>
                    <IconClose />
                  </button>
                </div>
              ) : (
                <>
                  <button className="bookmark-item-main" onClick={() => onSeek(b.timestamp)}>
                    <div className="bookmark-item-time mono">{formatTime(b.timestamp)}</div>
                    <div className={`bookmark-item-name ${!b.name ? 'untitled' : ''}`}>
                      {b.name || 'Untitled bookmark'}
                    </div>
                  </button>
                  <div className="bookmark-item-actions">
                    <button className="icon-btn" title="Rename" onClick={() => startEdit(b)}>
                      <IconEdit />
                    </button>
                    <button className="icon-btn danger" title="Delete" onClick={() => onDelete(b.id)}>
                      <IconTrash />
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
