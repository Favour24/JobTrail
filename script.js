// ── JobTrail script.js ──

// ── AUTH ────────────────────────────────────────────
const AUTH_KEY = 'jt_user';
const APPS_KEY = 'jt_applications';
const REMS_KEY = 'jt_reminders';

function getUser() {
  try { return JSON.parse(localStorage.getItem(AUTH_KEY)); } catch { return null; }
}
function saveUser(u) { localStorage.setItem(AUTH_KEY, JSON.stringify(u)); }
function logout() { localStorage.removeItem(AUTH_KEY); window.location.href = 'index.html'; }
function requireAuth() {
  if (!getUser()) { window.location.href = 'index.html'; return false; }
  return true;
}
function initNavUser() {
  const u = getUser();
  if (!u) return;
  const av = document.querySelector('.avatar');
  if (av) av.textContent = (u.name || u.email || 'U')[0].toUpperCase();
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);
}

// ── APPLICATIONS ────────────────────────────────────
function getApps() {
  try { return JSON.parse(localStorage.getItem(APPS_KEY)) || []; } catch { return []; }
}
function saveApps(apps) { localStorage.setItem(APPS_KEY, JSON.stringify(apps)); }
function getApp(id) { return getApps().find(a => a.id === id) || null; }
function deleteApp(id) {
  saveApps(getApps().filter(a => a.id !== id));
  // also delete related reminders
  saveReminders(getReminders().filter(r => r.appId !== id));
}
function addApp(data) {
  const apps = getApps();
  const app = { ...data, id: 'app_' + Date.now(), createdAt: new Date().toISOString() };
  apps.unshift(app);
  saveApps(apps);
  return app;
}
function updateApp(id, data) {
  const apps = getApps().map(a => a.id === id ? { ...a, ...data } : a);
  saveApps(apps);
}

// ── REMINDERS ───────────────────────────────────────
function getReminders() {
  try { return JSON.parse(localStorage.getItem(REMS_KEY)) || []; } catch { return []; }
}
function saveReminders(rems) { localStorage.setItem(REMS_KEY, JSON.stringify(rems)); }
function addReminder(data) {
  const rems = getReminders();
  const rem = { ...data, id: 'rem_' + Date.now(), createdAt: new Date().toISOString() };
  rems.unshift(rem);
  saveReminders(rems);
  return rem;
}
function deleteReminder(id) { saveReminders(getReminders().filter(r => r.id !== id)); }

// ── SEED DATA ────────────────────────────────────────
function seedIfEmpty() {
  if (getApps().length > 0) return;
  const apps = [
    { id:'app_1', company:'Flutterwave', role:'Product Analyst', date:'2025-03-05', status:'Applied', notes:'Applied via LinkedIn.', reminderDate:'', createdAt: new Date().toISOString() },
    { id:'app_2', company:'Paystack', role:'Product Manager', date:'2025-03-01', status:'Interview', notes:'Technical round scheduled.', reminderDate:'2025-03-20', createdAt: new Date().toISOString() },
    { id:'app_3', company:'Google', role:'Product Analyst', date:'2025-02-28', status:'Applied', notes:'Dream company 🚀', reminderDate:'', createdAt: new Date().toISOString() },
  ];
  saveApps(apps);
  const rems = [
    { id:'rem_1', appId:'app_2', type:'Follow up', date:'2025-03-20', time:'09:00', message:'Follow up with Paystack on interview status', createdAt: new Date().toISOString() },
  ];
  saveReminders(rems);
}

// ── HELPERS ──────────────────────────────────────────
function fmtDate(d) {
  if (!d) return '—';
  const dt = new Date(d + (d.includes('T') ? '' : 'T00:00:00'));
  return dt.toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' });
}
function statusClass(s) {
  const m = { 'Applied':'applied','Interview':'interview','Offer':'offer','Rejected':'rejected' };
  return m[s] || 'applied';
}
function reminderIcon(t) {
  const m = { 'Follow up':'📩', 'Interview':'🗓️', 'Deadline':'⏰' };
  return m[t] || '🔔';
}

// ── STRING ESCAPE ─────────────────────────────────────
function esc(s) {
  if (!s) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ── TOAST ────────────────────────────────────────────
function showToast(msg, duration = 2800) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), duration);
}

// ── MODAL ────────────────────────────────────────────
function openModal(id) { document.getElementById(id)?.classList.add('show'); }
function closeModal(id) { document.getElementById(id)?.classList.remove('show'); }
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) e.target.classList.remove('show');
});
