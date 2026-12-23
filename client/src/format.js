export const fmtDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const dateInput = (iso) => String(iso).slice(0, 10);   // value for <input type="date">
export const CATEGORIES = ['Education', 'Environment', 'Healthcare', 'Community Service', 'Animal Welfare'];

export const campusToday = () => new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10);
