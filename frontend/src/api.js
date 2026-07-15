const API_BASE = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  getVideos: () => request('/videos'),
  getVideo: (id) => request(`/videos/${id}`),
  getBookmarks: (userId, videoId) => request(`/bookmarks?userId=${userId}&videoId=${videoId}`),
  createBookmark: (payload) => request('/bookmarks', { method: 'POST', body: JSON.stringify(payload) }),
  updateBookmark: (id, patch) => request(`/bookmarks/${id}`, { method: 'PUT', body: JSON.stringify(patch) }),
  deleteBookmark: (id) => request(`/bookmarks/${id}`, { method: 'DELETE' }),
  getProgress: (userId) => request(`/progress?userId=${userId}`),
  saveProgress: (payload) => request('/progress', { method: 'POST', body: JSON.stringify(payload) }),
};
