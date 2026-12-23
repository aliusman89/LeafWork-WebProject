// Calendar dates are stored as UTC midnight. Campus time is UTC+5.
export const today = () => new Date(Math.floor((Date.now() + 5 * 3600000) / 86400000) * 86400000);
