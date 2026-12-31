const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL;

// Proxy mode: the browser calls this website's own /api/* and Next.js forwards
// it to the server. Cookies then belong to the website itself (first-party),
// so sign-in keeps working even when the browser blocks third-party cookies.
// Server-side page loads still call the server directly.
const PROXY = process.env.NEXT_PUBLIC_API_PROXY === '1';
const baseUrl = () => (PROXY && typeof window !== 'undefined' ? '' : SERVER_URL);

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const FRIENDLY = {
  429: 'Too many requests. Please wait a moment and try again.',
  503: 'The server is waking up. Please try again in a few seconds.',
};

// One place that talks to the server, so every call handles errors the same way.
async function request(path, options = {}) {
  const { method = 'GET', body, auth = false, next, cache, timeout } = options;

  let res;
  try {
    res = await fetch(`${baseUrl()}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      credentials: auth ? 'include' : undefined,
      body: body ? JSON.stringify(body) : undefined,
      ...(next && { next }),
      ...(cache && { cache }),
      ...(timeout && { signal: AbortSignal.timeout(timeout) }),
    });
  } catch {
    throw new ApiError(
      'Could not reach the server. Check your connection and try again.',
      0,
    );
  }

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new ApiError(
      data?.message || FRIENDLY[res.status] || 'Something went wrong.',
      res.status,
    );
  }

  return res.json();
}

const qs = params => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  });
  const text = search.toString();
  return text ? `?${text}` : '';
};

/* ---------- posts (public, cached on the Next.js server) ---------- */

export const getAllPosts = ({ page = 1, limit = 9, tag, q, kind } = {}) =>
  request(`/api/posts${qs({ page, limit, tag, q, kind })}`, {
    next: { revalidate: 60 },
    timeout: 12000,
  });

export const getTags = () =>
  request('/api/posts/tags', { next: { revalidate: 300 }, timeout: 12000 });

export const getPostBySlug = async slug => {
  try {
    return await request(`/api/posts/${encodeURIComponent(slug)}`, {
      next: { revalidate: 300 },
      timeout: 12000,
    });
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
};

/* ---------- posts (admin) ---------- */

export const createPost = data =>
  request('/api/posts', { method: 'POST', body: data, auth: true });

export const updatePost = (id, data) =>
  request(`/api/posts/${id}`, { method: 'PUT', body: data, auth: true });

export const deletePost = id =>
  request(`/api/posts/${id}`, { method: 'DELETE', auth: true });

export const getAllPostsForAdmin = () =>
  request('/api/posts/admin/all', { auth: true, cache: 'no-store' });

export const getPostById = id =>
  request(`/api/posts/admin/${id}`, { auth: true, cache: 'no-store' });

/* ---------- likes and comments ---------- */

export const toggleReaction = (postId, type = 'like') =>
  request('/api/reactions', {
    method: 'POST',
    body: { postId, type },
    auth: true,
  });

export const getPostReactions = postId =>
  request(`/api/reactions/${postId}`, { auth: true, cache: 'no-store' });

export const getPostComments = postId =>
  request(`/api/comments/${postId}`, { cache: 'no-store' });

export const createComment = (postId, content, parentCommentId = null) =>
  request('/api/comments', {
    method: 'POST',
    body: { postId, content, parentCommentId },
    auth: true,
  });

export const updateComment = (commentId, content) =>
  request(`/api/comments/${commentId}`, {
    method: 'PUT',
    body: { content },
    auth: true,
  });

export const deleteComment = commentId =>
  request(`/api/comments/${commentId}`, { method: 'DELETE', auth: true });

/* ---------- topic requests and votes ---------- */

export const getAllTopicRequests = (page = 1) =>
  request(`/api/topic-requests${qs({ page, limit: 20 })}`, {
    auth: true,
    cache: 'no-store',
  });

export const getMyTopicRequests = () =>
  request('/api/topic-requests/mine', { auth: true, cache: 'no-store' });

export const createTopicRequest = (title, reason) =>
  request('/api/topic-requests', {
    method: 'POST',
    body: { title, reason },
    auth: true,
  });

export const deleteTopicRequest = id =>
  request(`/api/topic-requests/${id}`, { method: 'DELETE', auth: true });

export const updateTopicStatus = (id, status, articleUrl) =>
  request(`/api/topic-requests/${id}/status`, {
    method: 'PATCH',
    body: { status, articleUrl },
    auth: true,
  });

export const castVote = (topicRequestId, value) =>
  request('/api/votes', {
    method: 'POST',
    body: { topicRequestId, value },
    auth: true,
  });

/* ---------- reader profile, badges and reading ---------- */

export const getMyProfile = () =>
  request('/api/profiles/me', { auth: true, cache: 'no-store' });

export const saveMyProfile = data =>
  request('/api/profiles/me', { method: 'PUT', body: data, auth: true });

export const getReaderProfile = async userId => {
  try {
    return await request(`/api/profiles/${userId}`, {
      next: { revalidate: 60 },
      timeout: 12000,
    });
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
};

export const startRead = postId =>
  request('/api/reads/start', { method: 'POST', body: { postId }, auth: true });

export const completeRead = (postId, scroll) =>
  request('/api/reads/complete', {
    method: 'POST',
    body: { postId, scroll },
    auth: true,
  });

/* ---------- reader research ---------- */

export const getResearchCriteria = () =>
  request('/api/research/criteria', { cache: 'no-store' });

export const getMyResearchList = () =>
  request('/api/research/mine', { auth: true, cache: 'no-store' });

export const getMyResearch = id =>
  request(`/api/research/mine/${id}`, { auth: true, cache: 'no-store' });

export const createResearch = data =>
  request('/api/research', { method: 'POST', body: data, auth: true });

export const updateResearch = (id, data) =>
  request(`/api/research/${id}`, { method: 'PUT', body: data, auth: true });

export const submitResearch = id =>
  request(`/api/research/${id}/submit`, { method: 'POST', auth: true });

export const withdrawResearch = id =>
  request(`/api/research/${id}/withdraw`, { method: 'POST', auth: true });

export const deleteResearch = id =>
  request(`/api/research/${id}`, { method: 'DELETE', auth: true });

/* ---------- research review (admin) ---------- */

export const getPendingResearch = () =>
  request('/api/research/admin/pending', { auth: true, cache: 'no-store' });

export const getResearchForReview = id =>
  request(`/api/research/admin/${id}`, { auth: true, cache: 'no-store' });

export const approveResearch = id =>
  request(`/api/research/admin/${id}/approve`, { method: 'POST', auth: true });

export const requestResearchChanges = (id, note) =>
  request(`/api/research/admin/${id}/request-changes`, {
    method: 'POST',
    body: { note },
    auth: true,
  });

export const claimTopic = id => request(`/api/topic-requests/${id}/claim`, { method: 'POST', auth: true });
export const releaseTopic = id => request(`/api/topic-requests/${id}/claim`, { method: 'DELETE', auth: true });

export const saveTopicLink = (id, articleUrl) =>
  request(`/api/topic-requests/${id}/link`, { method: 'PATCH', body: { articleUrl }, auth: true });

export const getAdminLevel = () => request('/api/team/me', { auth: true, cache: 'no-store' });
export const getTeam = () => request('/api/team', { auth: true, cache: 'no-store' });
export const addTeamMember = email => request('/api/team', { method: 'POST', body: { email }, auth: true });
export const removeTeamMember = id => request(`/api/team/${id}`, { method: 'DELETE', auth: true });
