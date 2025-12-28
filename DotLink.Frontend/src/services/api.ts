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
    getAll: () => api.request('/post'), // Assuming GET /api/post returns all posts or paginated
    getTrending: () => api.request('/trending/posts'),
    getTrendingTags: () => api.request('/trending/tags'),
    create: (data: any) => api.request('/post', { method: 'POST', body: JSON.stringify(data) }),
    search: (query: string) => api.request(`/search/posts?q=${encodeURIComponent(query)}`),
  },

  users: {
    getProfile: (id: string) => api.request(`/user/${id}`),
    getStats: (id: string) => api.request(`/user/${id}/stats`),
    search: (query: string) => api.request(`/search/users?q=${encodeURIComponent(query)}`),
  },

  media: {
    upload: (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      return api.requestFormData('/media/upload', formData);
    },
  },
};
