import api from './api';

export const bookingService = {
  /** Create a booking */
  createBooking: (data) => api.post('/api/bookings', data).then(r => r.data),

  /** Get renter's bookings */
  getMyBookings: (status) =>
    api.get('/api/bookings', { params: status ? { status } : {} }).then(r => r.data),

  /** Get a single booking */
  getBooking: (id) => api.get(`/api/bookings/${id}`).then(r => r.data),

  /** Cancel a booking */
  cancelBooking: (id, reason) =>
    api.patch(`/api/bookings/${id}/cancel`, { reason }).then(r => r.data),

  /** Owner: get booking requests */
  getOwnerRequests: (status) =>
    api.get('/api/bookings/owner/requests', { params: status ? { status } : {} }).then(r => r.data),

  /** Owner: accept a booking request */
  acceptBooking: (id) => api.patch(`/api/bookings/${id}/accept`).then(r => r.data),

  /** Owner: decline a booking request */
  declineBooking: (id, reason) =>
    api.patch(`/api/bookings/${id}/decline`, { reason }).then(r => r.data),

  /** Mark a booking as completed */
  completeBooking: (id) => api.patch(`/api/bookings/${id}/complete`).then(r => r.data),
};
