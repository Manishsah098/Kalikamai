import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

const getCookie = (name) => {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
};

let inMemoryCsrfToken = null;
export const setCsrfToken = (token) => {
  inMemoryCsrfToken = token || null;
};

export const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const method = (config.method || 'get').toLowerCase();
  if (!['get', 'head', 'options'].includes(method)) {
    const token = inMemoryCsrfToken || getCookie('kys_csrf');
    if (token) {
      config.headers['X-CSRF-Token'] = token;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.error?.message ||
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.';
    const enhanced = new Error(message);
    enhanced.status = error.response?.status;
    enhanced.details = error.response?.data?.error?.details || null;
    enhanced.code = error.response?.data?.error?.code || null;
    return Promise.reject(enhanced);
  }
);

export const apiService = {
  // Auth
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  changePassword: (data) => api.post('/auth/change-password', data).then((r) => r.data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data).then((r) => r.data),
  resetPassword: (data) => api.post('/auth/reset-password', data).then((r) => r.data),

  // Posts
  getPosts: (params) => api.get('/posts', { params }).then((r) => r.data),
  getPost: (id) => api.get(`/posts/${id}`).then((r) => r.data),
  createPost: (data) => api.post('/posts', data).then((r) => r.data),
  updatePost: (id, data) => api.put(`/posts/${id}`, data).then((r) => r.data),
  updatePostStatus: (id, status) => api.patch(`/posts/${id}/status`, { status }).then((r) => r.data),
  deletePost: (id) => api.delete(`/posts/${id}`).then((r) => r.data),

  // Projects
  getProjects: (params) => api.get('/projects', { params }).then((r) => r.data),
  getProject: (id) => api.get(`/projects/${id}`).then((r) => r.data),
  createProject: (data) => api.post('/projects', data).then((r) => r.data),
  updateProject: (id, data) => api.put(`/projects/${id}`, data).then((r) => r.data),
  deleteProject: (id) => api.delete(`/projects/${id}`).then((r) => r.data),

  // Members
  getMembers: (params) => api.get('/members', { params }).then((r) => r.data),
  getMember: (id) => api.get(`/members/${id}`).then((r) => r.data),
  createMember: (data) => api.post('/members', data).then((r) => r.data),
  updateMember: (id, data) => api.put(`/members/${id}`, data).then((r) => r.data),
  deleteMember: (id) => api.delete(`/members/${id}`).then((r) => r.data),

  // Vacancies & Applications
  getVacancies: (params) => api.get('/vacancies', { params }).then((r) => r.data),
  createVacancy: (data) => api.post('/vacancies', data).then((r) => r.data),
  updateVacancy: (id, data) => api.put(`/vacancies/${id}`, data).then((r) => r.data),
  deleteVacancy: (id) => api.delete(`/vacancies/${id}`).then((r) => r.data),
  submitApplication: (data) => api.post('/applications', data).then((r) => r.data),
  getApplications: (params) => api.get('/applications', { params }).then((r) => r.data),
  updateApplicationStatus: (id, data) => api.patch(`/applications/${id}/status`, data).then((r) => r.data),
  deleteApplication: (id) => api.delete(`/applications/${id}`).then((r) => r.data),

  // Volunteers
  submitVolunteer: (data) => api.post('/volunteers', data).then((r) => r.data),
  getVolunteers: (params) => api.get('/volunteers', { params }).then((r) => r.data),
  getVolunteer: (id) => api.get(`/volunteers/${id}`).then((r) => r.data),
  updateVolunteerStatus: (id, data) => api.patch(`/volunteers/${id}/status`, data).then((r) => r.data),
  deleteVolunteer: (id) => api.delete(`/volunteers/${id}`).then((r) => r.data),
  exportVolunteersCsv: (params) =>
    api.get('/volunteers/export/csv', { params, responseType: 'blob' }).then((r) => r.data),

  // Contacts
  submitContact: (data) => api.post('/contacts', data).then((r) => r.data),
  getContacts: (params) => api.get('/contacts', { params }).then((r) => r.data),
  updateContactStatus: (id, data) => api.patch(`/contacts/${id}/status`, data).then((r) => r.data),
  deleteContact: (id) => api.delete(`/contacts/${id}`).then((r) => r.data),

  // Media
  getMedia: (params) => api.get('/media', { params }).then((r) => r.data),
  uploadMedia: (formData, onUploadProgress) =>
    api
      .post('/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress,
      })
      .then((r) => r.data),
  deleteMedia: (id) => api.delete(`/media/${id}`).then((r) => r.data),

  // Dashboard & Audit
  getDashboardStats: () => api.get('/admin/dashboard/stats').then((r) => r.data),
  getRecentActivity: () => api.get('/admin/dashboard/recent-activity').then((r) => r.data),
  getAuditLogs: (params) => api.get('/admin/dashboard/audit-logs', { params }).then((r) => r.data),

  // Users & RBAC
  getUsers: (params) => api.get('/users', { params }).then((r) => r.data),
  createUser: (data) => api.post('/users', data).then((r) => r.data),
  updateUser: (id, data) => api.put(`/users/${id}`, data).then((r) => r.data),
  deleteUser: (id) => api.delete(`/users/${id}`).then((r) => r.data),
  getRoles: () => api.get('/users/roles').then((r) => r.data),
  getPermissions: () => api.get('/users/permissions').then((r) => r.data),
  updateRolePermissions: (id, permissionIds) =>
    api.put(`/users/roles/${id}/permissions`, { permissionIds }).then((r) => r.data),

  // Meta
  getCategories: () => api.get('/meta/categories').then((r) => r.data),
  createCategory: (data) => api.post('/meta/categories', data).then((r) => r.data),
  getDepartments: () => api.get('/meta/departments').then((r) => r.data),
  createDepartment: (data) => api.post('/meta/departments', data).then((r) => r.data),
  getPublicStats: () => api.get('/meta/public-stats').then((r) => r.data),
};
