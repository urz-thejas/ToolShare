import api from './api';

export const toolService = {
  /** Browse/search tools with filters */
  getTools: (params) => api.get('/api/tools', { params }).then(r => r.data),

  /** Get a single tool detail */
  getTool: (id) => api.get(`/api/tools/${id}`).then(r => r.data),

  /** Get owner's own tools */
  getMyTools: (params) => api.get('/api/tools/owner/me', { params }).then(r => r.data),

  /** Create a new tool listing */
  createTool: (data) => api.post('/api/tools', data).then(r => r.data),

  /** Update a tool */
  updateTool: (id, data) => api.patch(`/api/tools/${id}`, data).then(r => r.data),

  /** Delete a tool */
  deleteTool: (id) => api.delete(`/api/tools/${id}`).then(r => r.data),

  /** Pause or activate a listing */
  updateToolStatus: (id, status) => api.patch(`/api/tools/${id}/status`, { status }).then(r => r.data),

  /** Get all categories */
  getCategories: () => api.get('/api/categories').then(r => r.data),
};
