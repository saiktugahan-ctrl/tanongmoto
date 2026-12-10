// ==========================================
// STATE
// ==========================================
let authToken = localStorage.getItem('tm_token') || null;
let currentUser = JSON.parse(localStorage.getItem('tm_user') || 'null');
let motorcycles = [];
let maintenanceLogs = [];
let chatHistory = [];
let conversation = [];

// ==========================================
// HELPERS
// ==========================================
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showAuthAlert(message, type = 'danger') {
  const el = document.getElementById('auth-alert');
  if (!el) return;
  el.className = `alert alert-${type} py-2 small`;
  el.textContent = message;
  el.classList.remove('d-none');
}

function clearAuthAlert() {
  const el = document.getElementById('auth-alert');
  if (!el) return;
  el.textContent = '';
  el.classList.add('d-none');
}

function showToast(message, type = 'success') {
  const el = document.getElementById('global-toast');
  if (!el) return;
  el.className = `alert alert-${type} py-2 small shadow-sm`;
  el.textContent = message;
  el.classList.remove('d-none');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.add('d-none'), 4000);
}

async function apiFetch(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && authToken) {
      logout();
    }
    throw new Error(data.error || data.message || 'Request failed');
  }
  return data;
}

function getSelectedMotorcycle() {
  const id = document.getElementById('active-moto-select')?.value;
  return motorcycles.find((m) => m.id === id) || null;
}

function getUrgencyMeta(level) {
  const normalized = (level || '').toLowerCase();
  if (normalized.includes('stop')) {
    return { badge: 'bg-danger', cardClass: 'urgency-danger', icon: 'bi-exclamation-octagon-fill' };
  }
  if (normalized.includes('safe')) {
    return { badge: 'bg-success', cardClass: 'urgency-safe', icon: 'bi-check-circle-fill' };
  }
  return { badge: 'bg-warning text-dark', cardClass: '', icon: 'bi-exclamation-triangle-fill' };
}

// ==========================================
// NAVIGATION & AUTH FLOW
// ==========================================
function showSection(sectionId) {
  ['landing-section', 'auth-section', 'onboarding-section', 'dashboard-section'].forEach((id) => {
    document.getElementById(id)?.classList.toggle('d-none', id !== sectionId);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openAuth(defaultTab = 'login') {
  clearAuthAlert();
  showSection('auth-section');
  const tabBtn = document.querySelector(`#authTabs button[data-bs-target="#${defaultTab}-pane"]`);
  if (tabBtn) tabBtn.click();
}

function saveSession(session, user) {
  authToken = session?.access_token || null;
  currentUser = user || null;
  if (authToken) {
    localStorage.setItem('tm_token', authToken);
    localStorage.setItem('tm_user', JSON.stringify(currentUser));
  }
}

function logout() {
  authToken = null;
  currentUser = null;
  localStorage.removeItem('tm_token');
  localStorage.removeItem('tm_user');
  document.getElementById('login-form')?.reset();
  document.getElementById('login-email').value = '';
  document.getElementById('login-password').value = '';
  clearAuthAlert();
  showSection('auth-section');
}

async function enterAppAfterAuth() {
  try {
    clearAuthAlert();
    const data = await apiFetch('/api/motorcycles');
    motorcycles = data.motorcycles || [];

    if (motorcycles.length === 0) {
      showSection('onboarding-section');
      return;
    }

    openDashboard();
  } catch (err) {
    showAuthAlert(err.message);
    showSection('auth-section');
  }
}

async function openDashboard() {
  showSection('dashboard-section');
  const displayName = currentUser?.user_metadata?.full_name || currentUser?.email || 'Rider';
  document.getElementById('user-display').textContent = `Hi, ${displayName}`;
  renderMotorcycleDropdowns();
  resetChat();
  await Promise.all([loadMaintenanceLogs(), loadChatHistory()]);
}

// ==========================================
// MOTORCYCLE PROFILES
// ==========================================
function renderMotorcycleDropdowns() {
  const activeSelect = document.getElementById('active-moto-select');
  const maintSelect = document.getElementById('maint-moto');

  if (motorcycles.length === 0) {
    const emptyOpt = '<option value="">No motorcycle added yet</option>';
    activeSelect.innerHTML = emptyOpt;
    maintSelect.innerHTML = emptyOpt;
    return;
  }

  const optionsHtml = motorcycles
    .map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.brand)} ${escapeHtml(m.model)} (${escapeHtml(m.year)})</option>`)
    .join('');

  activeSelect.innerHTML = optionsHtml;
  maintSelect.innerHTML = optionsHtml;
}

async function createMotorcycle(brand, model, year, current_mileage) {
  const data = await apiFetch('/api/motorcycles', {
    method: 'POST',
    body: JSON.stringify({ brand, model, year, current_mileage })
  });
  motorcycles.unshift(data.motorcycle);
  renderMotorcycleDropdowns();
}

// ==========================================
// 1. CHAT DIAGNOSIS (Gemini AI)
// ==========================================
function resetChat() {
  conversation = [];
  const box = document.getElementById('chat-messages');
  box.innerHTML = `
    <div class="msg-row ai">
      <div class="msg-bubble">
        <strong>Kumusta, Bay! 🏍️</strong><br />
        Describe your motorcycle problem in <strong>Bisaya, Tagalog, or English</strong>—for example: hard to start, soft brakes, or strange engine noise.
      </div>
    </div>
  `;
}

function appendUserMessage(text) {
  const box = document.getElementById('chat-messages');
  box.insertAdjacentHTML(
    'beforeend',
    `<div class="msg-row user"><div class="msg-bubble">${escapeHtml(text)}</div></div>`
  );
  box.scrollTop = box.scrollHeight;
}

function appendTypingIndicator() {
  const box = document.getElementById('chat-messages');
  box.insertAdjacentHTML(
    'beforeend',
    `<div id="typing-indicator" class="msg-row ai">
      <div class="msg-bubble text-muted"><span class="spinner-border spinner-border-sm me-2"></span>Analyzing your motorcycle symptoms...</div>
    </div>`
  );
  box.scrollTop = box.scrollHeight;
}

function removeTypingIndicator() {
  document.getElementById('typing-indicator')?.remove();
}

function appendDiagnosisResponse(diagnosis, originalProblemText) {
  const box = document.getElementById('chat-messages');

  if (diagnosis.needs_more_info) {
    const questionsHtml = (diagnosis.follow_up_questions || [])
      .map((q) => `<li>${escapeHtml(q)}</li>`)
      .join('');

    box.insertAdjacentHTML(
      'beforeend',
      `<div class="msg-row ai">
        <div class="msg-bubble">
          <p class="mb-2">${escapeHtml(diagnosis.reply_message)}</p>
          ${questionsHtml ? `<ul class="mb-0 ps-3">${questionsHtml}</ul>` : ''}
        </div>
      </div>`
    );
    box.scrollTop = box.scrollHeight;
    return;
  }

  const urgency = getUrgencyMeta(diagnosis.urgency_level);
  const causesHtml = (diagnosis.likely_causes || []).map((c) => `<li>${escapeHtml(c)}</li>`).join('');
  const checksHtml = (diagnosis.what_to_check_first || []).map((c) => `<li>${escapeHtml(c)}</li>`).join('');
  const cardId = `diag-${Date.now()}`;

  box.insertAdjacentHTML(
    'beforeend',
    `<div class="msg-row ai">
      <div class="diagnosis-card ${urgency.cardClass} shadow-sm" id="${cardId}">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <span class="badge bg-dark">${escapeHtml(diagnosis.category || 'General')}</span>
          <span class="badge ${urgency.badge}">
            <i class="bi ${urgency.icon} me-1"></i>${escapeHtml(diagnosis.urgency_level)}
          </span>
        </div>

        <p class="fw-semibold mb-3">${escapeHtml(diagnosis.reply_message)}</p>

        <div class="mb-2">
          <div class="small fw-bold text-uppercase text-muted">Likely Causes</div>
          <ul class="small mb-2 ps-3">${causesHtml}</ul>
        </div>

        <div class="mb-2">
          <div class="small fw-bold text-uppercase text-muted">What to Check First</div>
          <ul class="small mb-2 ps-3">${checksHtml}</ul>
        </div>

        <div class="mb-3">
          <div class="small fw-bold text-uppercase text-muted">When to See a Mechanic</div>
          <p class="small mb-0">${escapeHtml(diagnosis.when_to_see_mechanic)}</p>
        </div>

        <div class="alert alert-secondary py-2 px-3 small mb-3">
          <i class="bi bi-info-circle me-1"></i>${escapeHtml(diagnosis.disclaimer)}
        </div>

        <div class="d-flex flex-wrap gap-2">
          <button type="button" class="btn btn-sm btn-dark save-history-btn">
            <i class="bi bi-bookmark-check me-1"></i> Save to History
          </button>
          <button type="button" class="btn btn-sm btn-outline-warning text-dark fw-semibold log-service-btn">
            <i class="bi bi-tools me-1"></i> Log Service
          </button>
        </div>
      </div>
    </div>`
  );

  const cardEl = document.getElementById(cardId);
  cardEl.querySelector('.save-history-btn').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    try {
      const moto = getSelectedMotorcycle();
      await apiFetch('/api/chat-history', {
        method: 'POST',
        body: JSON.stringify({
          motorcycle_id: moto?.id || null,
          language: document.getElementById('chat-language').value,
          problem_description: originalProblemText,
          diagnosis
        })
      });
      btn.innerHTML = '<i class="bi bi-check-lg me-1"></i> Saved!';
      showToast('Diagnosis saved to Chat History!');
      loadChatHistory();
    } catch (err) {
      btn.disabled = false;
      showToast(err.message, 'danger');
    }
  });

  cardEl.querySelector('.log-service-btn').addEventListener('click', () => {
    document.getElementById('maint-service').value = `${diagnosis.category || 'General'} Check / Repair`;
    document.getElementById('maint-date').value = new Date().toISOString().split('T')[0];
    document.getElementById('maint-notes').value = `From TanongMoto AI: ${diagnosis.reply_message}`;
    new bootstrap.Tab(document.getElementById('tab-logbook-btn')).show();
    showToast('Pre-filled your Maintenance Logbook form—review and click Save Record!', 'info');
  });

  box.scrollTop = box.scrollHeight;
}

// ==========================================
// 2. MAINTENANCE LOGBOOK
// ==========================================
async function loadMaintenanceLogs() {
  try {
    const data = await apiFetch('/api/maintenance');
    maintenanceLogs = data.logs || [];
    renderReminders();
    renderMaintenanceList();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

function renderReminders() {
  const container = document.getElementById('reminders-container');
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcoming = maintenanceLogs.filter((log) => {
    if (!log.next_due_date) return false;
    const due = new Date(log.next_due_date);
    const diffDays = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
    return diffDays <= 14;
  });

  if (upcoming.length === 0) {
    container.innerHTML = '';
    return;
  }

  const items = upcoming
    .map((log) => {
      const due = new Date(log.next_due_date);
      const isOverdue = due < today;
      const bike = log.motorcycles ? `${log.motorcycles.brand} ${log.motorcycles.model}` : 'Motorcycle';
      return `<div class="d-flex justify-content-between align-items-center small py-1 border-bottom border-warning-subtle">
        <span><strong>${escapeHtml(log.service_type)}</strong> (${escapeHtml(bike)})</span>
        <span class="badge ${isOverdue ? 'bg-danger' : 'bg-warning text-dark'}">
          ${isOverdue ? 'Overdue: ' : 'Due: '}${escapeHtml(log.next_due_date)}
        </span>
      </div>`;
    })
    .join('');

  container.innerHTML = `
    <div class="alert alert-warning border-0 shadow-sm rounded-4 mb-0">
      <div class="fw-bold small mb-2"><i class="bi bi-bell-fill me-1"></i>Upcoming Maintenance &amp; Oil Change Reminders</div>
      ${items}
    </div>
  `;
}

function renderMaintenanceList() {
  const container = document.getElementById('maintenance-list');
  if (maintenanceLogs.length === 0) {
    container.innerHTML = '<p class="text-muted small mb-0">No service records yet. Log your latest oil change or repair on the left!</p>';
    return;
  }

  container.innerHTML = maintenanceLogs
    .map((log) => {
      const bike = log.motorcycles ? `${log.motorcycles.brand} ${log.motorcycles.model} (${log.motorcycles.year})` : 'General';
      return `
        <div class="border rounded-3 p-3 mb-2 bg-light">
          <div class="d-flex justify-content-between align-items-start gap-2">
            <div>
              <div class="fw-bold">${escapeHtml(log.service_type)}</div>
              <div class="text-muted small">${escapeHtml(bike)} • Done on <strong>${escapeHtml(log.service_date)}</strong> ${log.mileage_at_service ? `at ${escapeHtml(log.mileage_at_service)} km` : ''}</div>
              ${log.next_due_date || log.next_due_mileage ? `<div class="small text-primary mt-1"><i class="bi bi-calendar-event me-1"></i>Next due: ${escapeHtml(log.next_due_date || '—')} ${log.next_due_mileage ? `(${escapeHtml(log.next_due_mileage)} km)` : ''}</div>` : ''}
              ${log.notes ? `<div class="small mt-1">${escapeHtml(log.notes)}</div>` : ''}
            </div>
            <div class="d-flex gap-1">
              <button class="btn btn-sm btn-outline-secondary edit-maint-btn" data-id="${escapeHtml(log.id)}" title="Edit"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-sm btn-outline-danger delete-maint-btn" data-id="${escapeHtml(log.id)}" title="Delete"><i class="bi bi-trash"></i></button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  container.querySelectorAll('.edit-maint-btn').forEach((btn) => {
    btn.addEventListener('click', () => startEditMaintenance(btn.dataset.id));
  });

  container.querySelectorAll('.delete-maint-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await apiFetch(`/api/maintenance/${btn.dataset.id}`, { method: 'DELETE' });
        showToast('Maintenance record deleted.');
        loadMaintenanceLogs();
      } catch (err) {
        showToast(err.message, 'danger');
      }
    });
  });
}

function startEditMaintenance(id) {
  const log = maintenanceLogs.find((l) => l.id === id);
  if (!log) return;
  document.getElementById('maint-id').value = log.id;
  document.getElementById('maint-form-title').textContent = 'Update Maintenance Record';
  document.getElementById('maint-cancel-edit').classList.remove('d-none');
  if (log.motorcycle_id) document.getElementById('maint-moto').value = log.motorcycle_id;
  document.getElementById('maint-service').value = log.service_type || '';
  document.getElementById('maint-date').value = log.service_date || '';
  document.getElementById('maint-mileage').value = log.mileage_at_service || '';
  document.getElementById('maint-next-date').value = log.next_due_date || '';
  document.getElementById('maint-next-mileage').value = log.next_due_mileage || '';
  document.getElementById('maint-notes').value = log.notes || '';
}

function resetMaintenanceForm() {
  document.getElementById('maintenance-form').reset();
  document.getElementById('maint-id').value = '';
  document.getElementById('maint-form-title').textContent = 'Add Maintenance Record';
  document.getElementById('maint-cancel-edit').classList.add('d-none');
  document.getElementById('maint-date').value = new Date().toISOString().split('T')[0];
}

// ==========================================
// 3. CHAT HISTORY
// ==========================================
async function loadChatHistory() {
  try {
    const data = await apiFetch('/api/chat-history');
    chatHistory = data.history || [];
    renderChatHistory();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

function renderChatHistory() {
  const container = document.getElementById('history-list');
  if (chatHistory.length === 0) {
    container.innerHTML = '<p class="text-muted small mb-0">No saved diagnoses yet. Complete a diagnosis in Chat Diagnosis and click "Save to History".</p>';
    return;
  }

  container.innerHTML = chatHistory
    .map((item) => {
      const diag = item.diagnosis_json || {};
      const urgency = getUrgencyMeta(item.urgency_level);
      const bike = item.motorcycles ? `${item.motorcycles.brand} ${item.motorcycles.model} (${item.motorcycles.year})` : 'No bike selected';
      const dateStr = new Date(item.created_at).toLocaleString();
      const causes = (diag.likely_causes || []).map((c) => `<li>${escapeHtml(c)}</li>`).join('');
      const checks = (diag.what_to_check_first || []).map((c) => `<li>${escapeHtml(c)}</li>`).join('');

      return `
        <div class="border rounded-3 p-3 mb-3 bg-light">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
            <div>
              <span class="badge bg-dark me-1">${escapeHtml(item.category || 'Others')}</span>
              <span class="badge ${urgency.badge}">${escapeHtml(item.urgency_level || 'Check soon')}</span>
              <span class="small text-muted ms-2">${escapeHtml(bike)} • ${escapeHtml(dateStr)}</span>
            </div>
            <button class="btn btn-sm btn-outline-danger delete-history-btn" data-id="${escapeHtml(item.id)}">
              <i class="bi bi-trash"></i>
            </button>
          </div>
          <p class="fw-semibold mb-2">Problem: "${escapeHtml(item.problem_description)}"</p>
          <p class="small mb-2">${escapeHtml(diag.reply_message || '')}</p>
          <details class="small">
            <summary class="fw-semibold text-primary" style="cursor:pointer;">View Full Diagnosis Details</summary>
            <div class="mt-2 ps-2 border-start border-warning border-3">
              <strong>Likely Causes:</strong>
              <ul>${causes}</ul>
              <strong>What to Check First:</strong>
              <ul>${checks}</ul>
              <strong>When to See a Mechanic:</strong>
              <p class="mb-1">${escapeHtml(diag.when_to_see_mechanic || '')}</p>
              <em class="text-muted">${escapeHtml(diag.disclaimer || '')}</em>
            </div>
          </details>
        </div>
      `;
    })
    .join('');

  container.querySelectorAll('.delete-history-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await apiFetch(`/api/chat-history/${btn.dataset.id}`, { method: 'DELETE' });
        showToast('History entry deleted.');
        loadChatHistory();
      } catch (err) {
        showToast(err.message, 'danger');
      }
    });
  });
}

// ==========================================
// EVENT LISTENERS
// ==========================================
document.getElementById('landing-login-btn')?.addEventListener('click', () => openAuth('login'));
document.getElementById('hero-login-btn')?.addEventListener('click', () => openAuth('login'));
document.getElementById('landing-signup-btn')?.addEventListener('click', () => openAuth('signup'));
document.getElementById('hero-signup-btn')?.addEventListener('click', () => openAuth('signup'));
document.getElementById('cta-signup-btn')?.addEventListener('click', () => openAuth('signup'));
document.getElementById('back-to-landing-btn')?.addEventListener('click', () => {
  clearAuthAlert();
  showSection('landing-section');
});

document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearAuthAlert();
  const btn = e.target.querySelector('button[type="submit"]');
  if (btn) btn.disabled = true;

  try {
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    saveSession(data.session, data.user);
    await enterAppAfterAuth();
  } catch (err) {
    showAuthAlert(err.message, 'danger');
  } finally {
    if (btn) btn.disabled = false;
  }
});

document.getElementById('signup-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearAuthAlert();

  const btn = e.target.querySelector('button[type="submit"]');
  const full_name = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('signup-email').value.trim();
  const password = document.getElementById('signup-password').value;

  // Require at least First Name and Last Name
  const nameParts = full_name.split(/\s+/).filter(Boolean);
  if (nameParts.length < 2 || nameParts[0].length < 2 || nameParts[nameParts.length - 1].length < 2) {
    showAuthAlert('Please enter your full name (First Name and Last Name).', 'danger');
    document.getElementById('signup-name').focus();
    return;
  }

  if (btn) btn.disabled = true;

  try {
    await apiFetch('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ full_name, email, password })
    });

    e.target.reset();

    // Clear Login form so previous user credentials are removed
    document.getElementById('login-form')?.reset();
    document.getElementById('login-email').value = '';
    document.getElementById('login-password').value = '';

    // Switch back to Log In tab
    const loginTabBtn = document.querySelector('#authTabs button[data-bs-target="#login-pane"]');
    if (loginTabBtn) {
      loginTabBtn.click();
    }

    showAuthAlert('Account created! Please log in with your email and password.', 'success');
  } catch (err) {
    showAuthAlert(err.message, 'danger');
  } finally {
    if (btn) btn.disabled = false;
  }
});

document.getElementById('onboarding-moto-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await createMotorcycle(
      document.getElementById('ob-brand').value,
      document.getElementById('ob-model').value,
      document.getElementById('ob-year').value,
      document.getElementById('ob-mileage').value
    );
    await openDashboard();
    showToast('Motorcycle profile saved!');
  } catch (err) {
    showToast(err.message, 'danger');
  }
});

document.getElementById('skip-onboarding-btn').addEventListener('click', () => openDashboard());

document.getElementById('modal-moto-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await createMotorcycle(
      document.getElementById('m-brand').value,
      document.getElementById('m-model').value,
      document.getElementById('m-year').value,
      document.getElementById('m-mileage').value
    );
    e.target.reset();
    bootstrap.Modal.getInstance(document.getElementById('addMotoModal'))?.hide();
    showToast('New motorcycle added!');
  } catch (err) {
    showToast(err.message, 'danger');
  }
});

document.getElementById('logout-btn').addEventListener('click', logout);
document.getElementById('new-chat-btn').addEventListener('click', resetChat);
document.getElementById('refresh-history-btn').addEventListener('click', loadChatHistory);
document.getElementById('maint-cancel-edit').addEventListener('click', resetMaintenanceForm);

document.querySelectorAll('.quick-prompt-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.getElementById('chat-input').value = btn.textContent;
    document.getElementById('chat-input').focus();
  });
});

document.getElementById('chat-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = document.getElementById('chat-input');
  const sendBtn = document.getElementById('chat-send-btn');
  const text = input.value.trim();
  if (!text) return;

  input.value = '';
  sendBtn.disabled = true;

  appendUserMessage(text);
  conversation.push({ role: 'user', text });
  appendTypingIndicator();

  try {
    const data = await apiFetch('/api/diagnose', {
      method: 'POST',
      body: JSON.stringify({
        conversation,
        motorcycle: getSelectedMotorcycle(),
        language: document.getElementById('chat-language').value
      })
    });

    removeTypingIndicator();
    const diag = data.diagnosis;
    conversation.push({ role: 'assistant', text: diag.reply_message || '' });

    const problemSummary = conversation.find((m) => m.role === 'user')?.text || text;
    appendDiagnosisResponse(diag, problemSummary);
  } catch (err) {
    removeTypingIndicator();
    conversation.pop();
    const box = document.getElementById('chat-messages');
    box.insertAdjacentHTML(
      'beforeend',
      `<div class="msg-row ai">
        <div class="msg-bubble border border-danger text-danger">
          <i class="bi bi-exclamation-triangle-fill me-1"></i>
          ${escapeHtml(err.message || 'Naay error sa AI server. Palihog i-try og send balik.')}
        </div>
      </div>`
    );
    box.scrollTop = box.scrollHeight;
    showToast(err.message, 'danger');
  } finally {
    sendBtn.disabled = false;
    input.focus();
  }
});

document.getElementById('maintenance-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const editId = document.getElementById('maint-id').value;
  const payload = {
    motorcycle_id: document.getElementById('maint-moto').value || null,
    service_type: document.getElementById('maint-service').value,
    service_date: document.getElementById('maint-date').value,
    mileage_at_service: document.getElementById('maint-mileage').value,
    next_due_date: document.getElementById('maint-next-date').value,
    next_due_mileage: document.getElementById('maint-next-mileage').value,
    notes: document.getElementById('maint-notes').value
  };

  try {
    if (editId) {
      await apiFetch(`/api/maintenance/${editId}`, { method: 'PUT', body: JSON.stringify(payload) });
      showToast('Maintenance record updated!');
    } else {
      await apiFetch('/api/maintenance', { method: 'POST', body: JSON.stringify(payload) });
      showToast('Maintenance record saved!');
    }
    resetMaintenanceForm();
    loadMaintenanceLogs();
  } catch (err) {
    showToast(err.message, 'danger');
  }
});

// ==========================================
// INITIAL BOOT
// ==========================================
document.getElementById('maint-date').value = new Date().toISOString().split('T')[0];

if (authToken) {
  enterAppAfterAuth();
} else {
  showSection('landing-section');
}