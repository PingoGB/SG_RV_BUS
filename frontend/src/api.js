const BASE = 'http://localhost:3001/api';

const getToken = () => localStorage.getItem('uf_token');

const get = url => fetch(url).then(r => { if (!r.ok) throw new Error(r.statusText); return r.json(); });
const post = (url, data) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(r => { if (!r.ok) throw new Error(r.statusText); return r.json(); });
const patch = (url, data = {}) => fetch(url, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(r => { if (!r.ok) throw new Error(r.statusText); return r.json(); });
const del = url => fetch(url, { method: 'DELETE' }).then(r => { if (!r.ok) throw new Error(r.statusText); return r.json(); });

export const api = {
  auth: {
    login: (email, password) => post(`${BASE}/auth/login`, { email, password }),
  },
  incidents: {
    list: () => get(`${BASE}/incidents`),
    create: (data) => {
      const headers = { 'Content-Type': 'application/json' };
      const token = getToken();
      if (token) headers['Authorization'] = `Bearer ${token}`;
      return fetch(`${BASE}/incidents`, {
        method: 'POST',
        headers,
        body: JSON.stringify(data)
      }).then(r => { if (!r.ok) throw new Error(r.statusText); return r.json(); });
    },
    approve: (id) => fetch(`${BASE}/incidents/${id}/approve`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` }
    }).then(r => { if (!r.ok) throw new Error(r.statusText); return r.json(); }),
    resolve: (id) => fetch(`${BASE}/incidents/${id}/resolve`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` }
    }).then(r => { if (!r.ok) throw new Error(r.statusText); return r.json(); }),
    delete: (id) => fetch(`${BASE}/incidents/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${getToken()}` }
    }).then(r => { if (!r.ok) throw new Error(r.statusText); return r.json(); }),
    stats: () => get(`${BASE}/incidents/stats/summary`),
  },
  routes: { list: () => get(`${BASE}/routes`) },
  alerts: {
    list: () => get(`${BASE}/alerts`),
    dismiss: (id) => del(`${BASE}/alerts/${id}`),
  }
};
