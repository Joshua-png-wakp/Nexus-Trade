const API_BASE = import.meta.env.DEV ? '/api' : '/.netlify/functions/api';

async function api(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const token = localStorage.getItem('token');

  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || `Request failed: ${res.status}`);
  }

  return data;
}

export const apiService = {
  setupAdmin: (password) => api('/setup-admin', { method: 'POST', body: JSON.stringify({ password }) }),
  setupStatus: () => api('/setup-status'),
  login: (email, password) => api('/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (data) => api('/register', { method: 'POST', body: JSON.stringify(data) }),
  me: () => api('/me'),
  getUsers: () => api('/users'),
  creditUser: (email, amount, note) => api('/credit', { method: 'POST', body: JSON.stringify({ email, amount, note }) }),
  deductUser: (email, amount, note) => api('/deduct', { method: 'POST', body: JSON.stringify({ email, amount, note }) }),
  submitKYC: (data) => api('/kyc-submit', { method: 'POST', body: JSON.stringify(data) }),
  getKYC: () => api('/kyc'),
  manageKYC: (email, status) => api('/kyc-manage', { method: 'POST', body: JSON.stringify({ email, status }) }),
  createDeposit: (data) => api('/deposit', { method: 'POST', body: JSON.stringify(data) }),
  getDeposits: () => api('/deposits'),
  manageDeposit: (id, status) => api('/deposit-manage', { method: 'POST', body: JSON.stringify({ id, status }) }),
  createWithdrawal: (data) => api('/withdrawal', { method: 'POST', body: JSON.stringify(data) }),
  getWithdrawals: () => api('/withdrawals'),
  manageWithdrawal: (id, status) => api('/withdrawal-manage', { method: 'POST', body: JSON.stringify({ id, status }) }),
  getWallet: () => api('/wallet'),
  updateWallet: (data) => api('/wallet', { method: 'POST', body: JSON.stringify(data) }),
  getTransactions: () => api('/transactions'),
  changeAdminPassword: (currentPassword, newPassword) => api('/change-admin-password', { 
    method: 'POST', 
    body: JSON.stringify({ currentPassword, newPassword }) 
  }),
};
