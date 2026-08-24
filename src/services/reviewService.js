import api from './api';

export const reviewService = {
  /** Create a review for a completed booking */
  createReview: (data) => api.post('/api/reviews', data).then(r => r.data),

  /** Get review for a specific booking */
  getBookingReview: (bookingId) => api.get(`/api/reviews/booking/${bookingId}`).then(r => r.data),

  /** Get reviews for a specific tool */
  getToolReviews: (toolId) => api.get(`/api/reviews/tool/${toolId}`).then(r => r.data),

  /** Edit own review (rating + comment) */
  editReview: (id, data) => api.patch(`/api/reviews/${id}`, data).then(r => r.data),

  /** Delete own review */
  deleteReview: (id) => api.delete(`/api/reviews/${id}`).then(r => r.data),

  /** Owner: reply to a review */
  replyToReview: (id, reply) => api.patch(`/api/reviews/${id}/reply`, { reply }).then(r => r.data),

  /** Owner: get all reviews for their tools */
  getOwnerReviews: () => api.get('/api/reviews/owner/me').then(r => r.data),
};
