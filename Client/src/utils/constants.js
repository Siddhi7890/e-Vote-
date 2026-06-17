export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const TOKEN_KEY = 'evote_admin_token';
export const ADMIN_KEY = 'evote_admin_profile';
export const VOTER_TOKEN_KEY = 'evote_voter_token';
export const VOTER_KEY = 'evote_voter_profile';

export const ELECTION_STATUSES = ['draft', 'active', 'completed', 'cancelled'];

export const STATUS_COLORS = {
  draft: 'bg-slate-100 text-slate-700',
  active: 'bg-emerald-100 text-emerald-700',
  completed: 'bg-blue-100 text-blue-700',
  cancelled: 'bg-red-100 text-red-700',
  success: 'bg-emerald-100 text-emerald-700',
  failure: 'bg-red-100 text-red-700',
  warning: 'bg-amber-100 text-amber-700',
  active_voter: 'bg-emerald-100 text-emerald-700',
  suspended: 'bg-amber-100 text-amber-700',
  deactivated: 'bg-red-100 text-red-700',
};

export const CHART_COLORS = [
  '#6366f1',
  '#8b5cf6',
  '#ec4899',
  '#f59e0b',
  '#10b981',
  '#06b6d4',
  '#f97316',
  '#84cc16',
];

export const SAMPLE_CITIES = [
  'Addis Ababa',
  'Dire Dawa',
  'Bahir Dar',
  'Mekelle',
  'Hawassa',
  'Adama',
];
