const API_BASE_URL = 'http://localhost:5024/api';

export const api = {
  async request(endpoint: string, options: RequestInit = {}) {
    const token = localStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'An error occurred' }));
      throw new Error(error.message || response.statusText);
    }

    if (response.status === 204) {
      return null;
    }

    return response.json();
  },

  async requestFormData(endpoint: string, formData: FormData) {
    const token = localStorage.getItem('token');
    const headers = {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      throw new Error(response.statusText);
    }

    return response.json();
  },

  auth: {
    login: (data: any) => api.request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
    register: (data: any) => api.request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    me: () => api.request('/user/me'),
  },

  posts: {
    getAll: (page = 1, pageSize = 10) => api.request(`/post/recent?pageNumber=${page}&pageSize=${pageSize}`),
    getFeed: (page = 1, pageSize = 10) => api.request(`/post/feed?pageNumber=${page}&pageSize=${pageSize}`),
    getTrending: () => api.request('/trending/posts'),
    getTrendingTags: () => api.request('/trending/tags'),
    create: (data: any) => api.request('/post', { method: 'POST', body: JSON.stringify(data) }),
    search: (query: string) => api.request(`/search/posts?q=${encodeURIComponent(query)}`),
    vote: (postId: string, isUpvote: boolean) => api.request(`/post/vote/${postId}`, { method: 'POST', body: JSON.stringify({ isUpvote }) }),
    getById: (postId: string) => api.request(`/post/${postId}`),
    getComments: (postId: string, page = 1, pageSize = 20) => api.request(`/post/${postId}/comments?pageNumber=${page}&pageSize=${pageSize}`),
  },

  users: {
    getProfile: (id: string) => api.request(`/user/${id}`),
    getStats: (id: string) => api.request(`/user/${id}/stats`),
    search: (query: string) => api.request(`/search/users?q=${encodeURIComponent(query)}`),
    follow: (userId: string) => api.request(`/user/${userId}/follow`, { method: 'POST' }),
    unfollow: (userId: string) => api.request(`/user/${userId}/unfollow`, { method: 'POST' }),
    getFollowers: (userId: string) => api.request(`/user/${userId}/followers`),
    getFollowings: (userId: string) => api.request(`/user/${userId}/followings`),
    updateProfile: (data: any) => api.request('/user', { method: 'PUT', body: JSON.stringify(data) }),
  },

  media: {
    upload: (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      return api.requestFormData('/media/upload', formData);
    },
  },

  chat: {
    getConversations: (page = 1, pageSize = 20) => 
      api.request(`/chat/conversations?page=${page}&pageSize=${pageSize}`),
    getMessages: (conversationId: string, page = 1, pageSize = 50) => 
      api.request(`/chat/conversations/${conversationId}/messages?page=${page}&pageSize=${pageSize}`),
    sendMessage: (recipientId: string, content: string) => 
      api.request('/chat/send', { method: 'POST', body: JSON.stringify({ recipientId, content }) }),
    getUnreadCount: () => api.request('/chat/unread-count'),
  },

  comments: {
    create: (postId: string, content: string, parentCommentId?: string) => 
      api.request(`/post/${postId}/comment`, { 
        method: 'POST', 
        body: JSON.stringify({ content, parentCommentId }) 
      }),
  },

  communities: {
    get: (name: string) => api.request(`/community/${name}`),
    create: (data: { name: string; displayName: string; description?: string; isPrivate?: boolean; isNsfw?: boolean }) => 
      api.request('/community', { method: 'POST', body: JSON.stringify(data) }),
    search: (query: string, page = 1, pageSize = 20) => 
      api.request(`/community/search?q=${encodeURIComponent(query)}&page=${page}&pageSize=${pageSize}`),
    getTrending: (count = 10) => api.request(`/community/trending?count=${count}`),
    getMy: () => api.request('/community/my'),
    join: (communityId: string) => api.request(`/community/${communityId}/join`, { method: 'POST' }),
    leave: (communityId: string) => api.request(`/community/${communityId}/leave`, { method: 'POST' }),
  },
};
