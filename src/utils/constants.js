export const APP_NAME = 'ToolShare';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export const BOOKING_STATUS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  DECLINED: 'declined',
  ACTIVE: 'active',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const TOOL_STATUS = {
  ACTIVE: 'active',
  PAUSED: 'paused',
  DELETED: 'deleted',
};

export const PAYMENT_TYPE = {
  RENTAL: 'rental',
  DEPOSIT: 'deposit',
  PAYOUT: 'payout',
  REFUND: 'refund',
};

export const REPORT_TYPE = {
  DISPUTE: 'dispute',
  DAMAGE: 'damage',
  NO_SHOW: 'no_show',
  OTHER: 'other',
};

export const REPORT_STATUS = {
  OPEN: 'open',
  RESOLVED: 'resolved',
  DISMISSED: 'dismissed',
};

export const NOTIFICATION_TYPE = {
  BOOKING_REQUEST: 'booking_request',
  BOOKING_ACCEPTED: 'booking_accepted',
  BOOKING_DECLINED: 'booking_declined',
  BOOKING_CANCELLED: 'booking_cancelled',
  BOOKING_COMPLETED: 'booking_completed',
  NEW_REVIEW: 'new_review',
  OWNER_REPLY: 'owner_reply',
  REPORT_UPDATE: 'report_update',
  SYSTEM: 'system',
};

export const CATEGORIES = [
  { name: 'Power Tools', slug: 'power-tools' },
  { name: 'Gardening', slug: 'gardening' },
  { name: 'Ladders', slug: 'ladders' },
  { name: 'Cameras', slug: 'cameras' },
  { name: 'Projectors', slug: 'projectors' },
  { name: 'Cleaning', slug: 'cleaning' },
  { name: 'Sports', slug: 'sports' },
  { name: 'Vehicles', slug: 'vehicles' },
];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest rated' },
];

export const SERVICE_FEE_PERCENT = 0.1; // 10% service fee

export const PICKUP_METHODS = [
  { value: 'pickup', label: 'Pickup' },
  { value: 'delivery', label: 'Delivery' },
];

export const BOOKING_STATUS_LABELS = {
  pending: { label: 'Pending', cls: 'badge-warning' },
  accepted: { label: 'Accepted', cls: 'badge-primary' },
  declined: { label: 'Declined', cls: 'badge-danger' },
  active: { label: 'Active', cls: 'badge-success' },
  completed: { label: 'Completed', cls: 'badge-neutral' },
  cancelled: { label: 'Cancelled', cls: 'badge-danger' },
};

export const TOOL_STATUS_LABELS = {
  active: { label: 'Active', cls: 'badge-success' },
  paused: { label: 'Paused', cls: 'badge-warning' },
  deleted: { label: 'Deleted', cls: 'badge-danger' },
};
