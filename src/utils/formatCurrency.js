/**
 * Format a number as Indian Rupees
 * @param {number} amount
 * @returns {string} e.g. "₹1,500"
 */
export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Format per-day price
 * @param {number} price
 * @returns {string} e.g. "₹500/day"
 */
export const formatPricePerDay = (price) => `${formatCurrency(price)}/day`;
