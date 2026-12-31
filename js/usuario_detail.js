// Detectar si estamos en localhost y apuntar al API de producción
const API_ROOT = '';

// ── Custom Cursor (OPTIMIZADO) ─────────────────────
const dot = document.getElementById('cursor-dot');
const ring = document.getElementById('cursor-ring');
let mouseX = 0, mouseY = 0;
let ringX = 0, ringY = 0;
let isTouchDevice = 'ontouchstart' in window;

if (!isTouchDevice) {
    let lastMoveTime = 0;
    document.addEventListener('mousemove', (e) => {
        const now = performance.now();
        if (now - lastMoveTime < 16) return;
        lastMoveTime = now;

        mouseX = e.clientX;
        mouseY = e.clientY;
        dot.style.transform = `translate3d(${mouseX - 3}px, ${mouseY - 3}px, 0)`;
    }, { passive: true });

    function animateRing() {
        ringX += (mouseX - ringX) * 0.15;
        ringY += (mouseY - ringY) * 0.15;
        ring.style.transform = `translate3d(${ringX - 18}px, ${ringY - 18}px, 0)`;
        requestAnimationFrame(animateRing);
    }
    animateRing();

    document.addEventListener('mouseover', (e) => {
        const target = e.target.closest('a, button, .sidebar-link, .btn, .tab-btn, .bot-card, .stat-card');
        if (target) {
            ring.style.width = '50px';
            ring.style.height = '50px';
            ring.style.borderColor = 'rgba(139, 92, 246, 0.9)';
        }
    }, { passive: true });

    document.addEventListener('mouseout', (e) => {
        const target = e.target.closest('a, button, .sidebar-link, .btn, .tab-btn, .bot-card, .stat-card');
        if (target) {
            ring.style.width = '36px';
            ring.style.height = '36px';
            ring.style.borderColor = 'rgba(139, 92, 246, 0.6)';
        }
    }, { passive: true });
}

// ── Scroll Progress ────────────────────────────────
let lastScrollTime = 0;
window.addEventListener('scroll', () => {
    const now = performance.now();
    if (now - lastScrollTime < 16) return;
    lastScrollTime = now;
    const p = (window.scrollY / (document.documentElement.scrollHeight - innerHeight)) * 100;
    const fill = document.getElementById('progress-fill');
    if (fill) fill.style.width = Math.min(100, Math.max(0, p)) + '%';
}, { passive: true });

// ── Reveal on Scroll ───────────────────────────────
const obs = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
        if (e.isIntersecting) {
            setTimeout(() => e.target.classList.add('in'), i * 30);
            obs.unobserve(e.target);
        }
    });
}, { threshold: 0.05 });

document.querySelectorAll('.reveal').forEach(el => obs.observe(el));

// ── Sidebar Toggle ─────────────────────────────────
const sidebar = document.getElementById('sidebar');
const toggleBtn = document.getElementById('toggleSidebar');
const overlay = document.getElementById('overlay');
const dashboard = document.getElementById('dashboard');
let isMobile = window.innerWidth <= 900;

// Cargar estado guardado
const savedSidebarState = localStorage.getItem('sidebarCollapsed');
const savedDarkMode = localStorage.getItem('darkMode');

if (savedSidebarState === 'true' && !isMobile) {
    sidebar.classList.add('collapsed');
    dashboard.classList.add('sidebar-collapsed');
}

if (savedDarkMode === 'light') {
    document.body.classList.add('light-mode');
    const darkModeBtn = document.getElementById('darkModeToggle');
    if (darkModeBtn) darkModeBtn.innerHTML = '<i class="fas fa-sun"></i> <span>Light Mode</span>';
}

function updateLayout() {
    isMobile = window.innerWidth <= 900;
    if (isMobile) {
        sidebar.style.position = 'fixed';
        sidebar.style.left = sidebar.classList.contains('active') ? '0' : '-260px';
        dashboard.classList.remove('sidebar-collapsed');
    } else {
        sidebar.style.position = 'sticky';
        sidebar.style.left = 'auto';
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
        if (sidebar.classList.contains('collapsed')) {
            dashboard.classList.add('sidebar-collapsed');
        } else {
            dashboard.classList.remove('sidebar-collapsed');
        }
    }
}

let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(updateLayout, 100);
});
updateLayout();

toggleBtn.addEventListener('click', () => {
    if (isMobile) {
        sidebar.classList.toggle('active');
        overlay.classList.toggle('active');
    } else {
        sidebar.classList.toggle('collapsed');
        dashboard.classList.toggle('sidebar-collapsed');
        localStorage.setItem('sidebarCollapsed', sidebar.classList.contains('collapsed'));
    }
});

overlay.addEventListener('click', () => {
    sidebar.classList.remove('active');
    overlay.classList.remove('active');
});

// ── Dark Mode Toggle ───────────────────────────────
const darkModeBtn = document.getElementById('darkModeToggle');
if (darkModeBtn) {
    darkModeBtn.addEventListener('click', () => {
        document.body.classList.toggle('light-mode');
        const isLight = document.body.classList.contains('light-mode');
        darkModeBtn.innerHTML = isLight
            ? '<i class="fas fa-sun"></i> <span>Light Mode</span>'
            : '<i class="fas fa-moon"></i> <span>Dark Mode</span>';
        localStorage.setItem('darkMode', isLight ? 'light' : 'dark');
    });
}

// ── Logout Modal ───────────────────────────────────
const logoutBtn = document.getElementById('logoutBtn');
const logoutModal = document.getElementById('logoutModal');
if (logoutBtn && logoutModal) {
    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        logoutModal.classList.add('active');
    });
}

// ── Modal Functions ────────────────────────────────
function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add('active');
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove('active');
}

document.querySelectorAll('.modal-overlay').forEach(overlayModal => {
    overlayModal.addEventListener('click', e => {
        if (e.target === overlayModal) overlayModal.classList.remove('active');
    });
});

// ── EDIT MODE ──────────────────────────────────────
let editMode = false;
let currentUserData = null;

function toggleEditMode() {
    editMode = !editMode;
    const btn = document.getElementById('editToggleBtn');
    const adminBar = document.getElementById('adminBar');
    const body = document.body;

    if (editMode) {
        // Activar modo edición
        btn.classList.add('editing');
        btn.innerHTML = '<i class="fas fa-check"></i> <span>Modo Edición</span>';
        adminBar.style.display = 'flex';
        body.classList.add('edit-mode');

        // Hacer editables los campos
        document.querySelectorAll('.info-value[data-field]').forEach(el => {
            el.setAttribute('contenteditable', 'true');
            el.parentElement.classList.add('editing');
        });

        showToast('Modo edición activado. Haz clic en cualquier campo para editar.', 'info');
    } else {
        // Desactivar modo edición
        btn.classList.remove('editing');
        btn.innerHTML = '<i class="fas fa-edit"></i> <span>Editar Perfil</span>';
        adminBar.style.display = 'none';
        body.classList.remove('edit-mode');

        // Quitar editable
        document.querySelectorAll('.info-value[data-field]').forEach(el => {
            el.removeAttribute('contenteditable');
            el.parentElement.classList.remove('editing');
        });
    }
}

function cancelEdit() {
    toggleEditMode();
    showToast('Cambios cancelados', 'info');
}

function saveAllChanges() {
    const changes = {};
    document.querySelectorAll('.info-value[data-field]').forEach(el => {
        const field = el.getAttribute('data-field');
        const value = el.textContent.trim();
        changes[field] = value;
        el.removeAttribute('contenteditable');
        el.parentElement.classList.remove('editing');
    });

    // Simular guardado
    setTimeout(() => {
        toggleEditMode();
        showToast('✓ Cambios guardados exitosamente', 'success');
        console.log('Cambios guardados:', changes);
        // Aquí iría la llamada a API real
    }, 800);
}

function toggleSectionEdit(section) {
    const sectionEl = document.getElementById(section + 'Info');
    if (sectionEl) {
        sectionEl.querySelectorAll('.info-value[data-field]').forEach(el => {
            const isEditable = el.getAttribute('contenteditable') === 'true';
            if (isEditable) {
                el.removeAttribute('contenteditable');
                el.parentElement.classList.remove('editing');
            } else {
                el.setAttribute('contenteditable', 'true');
                el.parentElement.classList.add('editing');
            }
        });
    }
}

// ── User Profile Data ──────────────────────────────
const profileUserId = new URLSearchParams(window.location.search).get('id');

async function fetchUserProfile(id) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_ROOT}/api/users/${encodeURIComponent(id)}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        if (response.ok) return await response.json();
        throw new Error('No se pudo obtener usuario');
    } catch (err) {
        console.error('No se pudo cargar el perfil:', err);
        showToast('No se pudo cargar el usuario desde el servidor.', 'error');
        return null;
    }
}

function renderProfile(user) {
    currentUserData = user;
    const initials = `${user.nombre?.[0] || 'U'}${user.apellido?.[0] || 'N'}`.toUpperCase();
    const avatar = document.getElementById('profileAvatar');

    const escUD = v => String(v == null ? '' : v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    if (avatar) {
        const img = avatar.querySelector('img');
        if (!img || img.style.display === 'none') {
            avatar.innerHTML = `${escUD(initials)}<span class="status-badge ${user.status === 'active' ? 'online' : user.status === 'pending' ? 'warning' : 'offline'}" id="profileStatusBadge">● ${user.status === 'active' ? 'Online' : user.status === 'pending' ? 'Pendiente' : 'Suspendido'}</span>`;
        }
    }

    const nameEl = document.getElementById('profileName');
    if (nameEl) {
        nameEl.innerHTML = `${escUD(user.nombre)} ${escUD(user.apellido)} ${user.verified ? '<i class="fas fa-check-circle verified" title="Verificado"></i>' : ''}`;
    }

    const emailEl = document.getElementById('profileEmail');
    if (emailEl) emailEl.textContent = user.email;

    const idEl = document.getElementById('profileId');
    if (idEl) idEl.textContent = user.displayId || user.id;

    const tenantEl = document.getElementById('profileTenant');
    if (tenantEl) tenantEl.textContent = user.tenant;

    const memberSinceEl = document.getElementById('profileMemberSince');
    if (memberSinceEl && user.registered) {
        memberSinceEl.textContent = `Miembro desde: ${new Date(user.registered).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}`;
    }

    const lastAccessEl = document.getElementById('profileLastAccess');
    if (lastAccessEl && user.lastActivity) {
        lastAccessEl.textContent = `Último acceso: ${new Date(user.lastActivity).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })} ${new Date(user.lastActivity).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`;
    }

    // Badges
    const badgesEl = document.getElementById('profileBadges');
    if (badgesEl) {
        const badges = [];
        badges.push(`<span class="user-badge role"><i class="fas fa-id-badge"></i> ${user.rol === 'admin' ? 'Admin de Tenant' : user.rol === 'operator' ? 'Operador' : 'Viewer'}</span>`);
        if (user.verified || user.twoFactor) badges.push('<span class="user-badge verified"><i class="fas fa-shield-alt"></i> 2FA Activo</span>');
        if (user.plan) badges.push(`<span class="user-badge premium"><i class="fas fa-crown"></i> ${user.plan} Plan</span>`);
        badgesEl.innerHTML = badges.join('');
    }

    // Modals
    const resetUserNameEl = document.getElementById('resetUserName');
    if (resetUserNameEl) resetUserNameEl.textContent = `${user.nombre} ${user.apellido}`;

    const suspendUserNameEl = document.getElementById('suspendUserName');
    if (suspendUserNameEl) suspendUserNameEl.textContent = `${user.nombre} ${user.apellido}`;

    const sec2fa = document.getElementById('security2fa');
    if (sec2fa) sec2fa.textContent = (user.twoFactor || user.two_factor_enabled) ? 'Activo' : 'Inactivo';
    const secScore = document.getElementById('securityScore');
    if (secScore) secScore.textContent = (user.status === 'suspended') ? 'Cuenta suspendida' : '—';
}

async function initProfilePage() {
    if (!profileUserId) { showToast('Falta el identificador del usuario.', 'error'); return; }
    const user = await fetchUserProfile(profileUserId);
    if (user) renderProfile(user);
    loadUserSessions(profileUserId);
    loadUserApiKeys();
}

initProfilePage();

// ── Admin Actions ──────────────────────────────────
async function impersonateUser() {
    if (!profileUserId) { showToast('Usuario no identificado', 'error'); return; }
    const token = localStorage.getItem('token');
    if (!token) { showToast('Sesión no válida', 'error'); return; }
    if (!confirm('¿Iniciar sesión como este usuario? Se guardará la sesión actual como referencia.')) return;
    try {
        const res = await fetch(`${API_ROOT}/api/users/${encodeURIComponent(profileUserId)}/impersonate`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'No se pudo suplantar al usuario');
        if (data.token) {
            localStorage.setItem('token', data.token);
            if (data.user) {
                localStorage.setItem('userRole', data.user.rol || '');
                localStorage.setItem('empresaCodigo', data.user.empresa_codigo || data.user.tenant || '');
                if (data.user.empresa_nombre) localStorage.setItem('empresaNombre', data.user.empresa_nombre);
            }
            showToast(data.message || 'Sesión de suplantación iniciada', 'success');
            setTimeout(() => { window.location.href = 'dashboard.html'; }, 700);
        }
    } catch (err) { showToast(err.message, 'error'); }
}

async function executeSuspend() {
    const reason = document.getElementById('suspendReason').value;
    const notes = document.getElementById('suspendNotes').value.trim();
    if (!reason) { showToast('Selecciona un motivo de suspensión', 'error'); return; }
    if (!profileUserId) { showToast('Usuario no identificado', 'error'); return; }
    const token = localStorage.getItem('token');
    if (!token) { showToast('Sesión no válida', 'error'); return; }
    const btn = document.getElementById('btnSuspend');
    if (btn) btn.disabled = true;
    try {
        const res = await fetch(`${API_ROOT}/api/users/${encodeURIComponent(profileUserId)}`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'suspended', reason, notas: notes })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'No se pudo suspender al usuario');
        closeModal('suspendModal');
        showToast('Cuenta suspendida correctamente', 'success');
        if (currentUserData) currentUserData.status = 'suspended';
        const badge = document.getElementById('profileStatusBadge');
        if (badge) { badge.className = 'status-badge offline'; badge.textContent = '● Suspendido'; }
        setTimeout(() => window.location.reload(), 800);
    } catch (err) {
        showToast(err.message, 'error');
        if (btn) btn.disabled = false;
    }
}

async function generateApiKey() {
    const name = document.getElementById('apiKeyName').value.trim();
    if (!name) { showToast('Ingresa un nombre para la clave', 'error'); return; }
    const token = localStorage.getItem('token');
    if (!token) { showToast('Sesión no válida. Inicia sesión nuevamente.', 'error'); return; }
    try {
        const response = await fetch(`${API_ROOT}/api/tenant/apikeys`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ nombre: name })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || 'No se pudo crear la clave API');
        const newKey = data.clave || (data.key && data.key.clave);
        if (!newKey) throw new Error('El servidor no devolvió la clave API');
        closeModal('createApiKeyModal');
        const safeKey = String(newKey).replace(/[^a-zA-Z0-9_\-]/g, '');
        const keyModal = document.createElement('div');
        keyModal.className = 'modal-overlay active';
        keyModal.innerHTML = `
            <div class="modal">
                <div class="modal-header">
                    <div class="modal-title"><i class="fas fa-key" style="color:var(--green);margin-right:8px;"></i>Clave Generada</div>
                    <button class="modal-close"><i class="fas fa-times"></i></button>
                </div>
                <div class="modal-body" style="text-align:center;">
                    <p style="font-size:13px;color:var(--gray);margin-bottom:16px;">Guarda esta clave en un lugar seguro. <strong>No se volverá a mostrar.</strong></p>
                    <div style="background:var(--card2);padding:12px;border-radius:8px;font-family:monospace;font-size:12px;color:var(--cyan);margin-bottom:16px;word-break:break-all;">${safeKey}</div>
                    <button class="btn btn-acc btn-sm" id="copyNewKeyBtn"><i class="fas fa-copy"></i> Copiar y Cerrar</button>
                </div>
            </div>`;
        document.body.appendChild(keyModal);
        keyModal.querySelector('.modal-close').addEventListener('click', () => keyModal.remove());
        keyModal.addEventListener('click', e => { if (e.target === keyModal) keyModal.remove(); });
        keyModal.querySelector('#copyNewKeyBtn').addEventListener('click', () => {
            navigator.clipboard.writeText(safeKey).then(() => showToast('✓ Clave copiada', 'success')).catch(() => {});
            keyModal.remove();
        });
        showToast('✓ Nueva clave API generada', 'success');
        document.getElementById('apiKeyName').value = '';
        if (document.getElementById('apiKeyPerms')) document.getElementById('apiKeyPerms').selectedIndex = 2;
        if (document.getElementById('apiKeyExpiry')) document.getElementById('apiKeyExpiry').value = '';
        loadUserApiKeys();
    } catch (error) {
        showToast(error.message || 'No se pudo crear la clave API.', 'error');
    }
}

function endSession(sessionId) {
    if (!sessionId) { showToast('Sesión no identificada', 'error'); return; }
    if (!confirm('¿Cerrar esta sesión?')) return;
    const token = localStorage.getItem('token');
    fetch(`${API_ROOT}/api/empresa/sessions/${encodeURIComponent(sessionId)}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    }).then(res => {
        if (!res.ok) throw new Error('No se pudo cerrar la sesión');
        showToast('Sesión cerrada', 'success');
        loadUserSessions(profileUserId);
    }).catch(err => showToast(err.message, 'error'));
}

function endAllSessions() {
    if (!profileUserId) { showToast('Usuario no identificado', 'error'); return; }
    if (!confirm('¿Cerrar TODAS las sesiones activas de este usuario?')) return;
    const token = localStorage.getItem('token');
    fetch(`${API_ROOT}/api/users/${encodeURIComponent(profileUserId)}/revoke-sessions`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
    }).then(res => {
        if (!res.ok) throw new Error('No se pudieron cerrar las sesiones');
        showToast('✓ Todas las sesiones cerradas', 'success');
        loadUserSessions(profileUserId);
    }).catch(err => showToast(err.message, 'error'));
}

function copyApiKey(key) {
    navigator.clipboard.writeText(key).then(() => {
        showToast('✓ Clave copiada al portapapeles', 'success');
    }).catch(() => showToast('No se pudo copiar', 'error'));
}

function revokeApiKey(keyId) {
    if (!keyId) return;
    if (!confirm('¿Revocar esta clave API?')) return;
    const token = localStorage.getItem('token');
    fetch(`${API_ROOT}/api/tenant/apikeys/${encodeURIComponent(keyId)}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    }).then(res => {
        if (!res.ok) throw new Error('No se pudo revocar la clave');
        showToast('✓ Clave API revocada', 'success');
        loadUserApiKeys();
    }).catch(err => showToast(err.message, 'error'));
}

async function loadUserSessions(userId) {
    const list = document.getElementById('sessionsList');
    if (!list || !userId) return;
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
        const res = await fetch(`${API_ROOT}/api/users/${encodeURIComponent(userId)}/sessions`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'No se pudieron cargar las sesiones');
        const sessions = data.sessions || [];
        const sessStat = document.getElementById('securitySessions');
        const devStat = document.getElementById('securityDevices');
        if (sessStat) sessStat.textContent = String(sessions.filter(x => x.isActive).length);
        if (devStat) devStat.textContent = String(new Set(sessions.map(x => x.deviceName)).size);
        if (!sessions.length) {
            list.innerHTML = '<div class="empty-state">Sin sesiones registradas para este usuario.</div>';
            return;
        }
        list.innerHTML = sessions.map(s => `
            <div class="device-item ${s.isCurrent ? 'current' : ''}">
                <div class="device-icon"><i class="fas ${s.deviceType === 'mobile' ? 'fa-mobile-alt' : 'fa-desktop'}"></i></div>
                <div class="device-info">
                    <div class="device-name">${String(s.deviceName || 'Dispositivo').replace(/</g, '&lt;')}</div>
                    <div class="device-meta">${s.ip ? String(s.ip).replace(/</g, '&lt;') : 'IP no registrada'} · ${s.lastActivity ? new Date(s.lastActivity).toLocaleString('es-ES') : 'Sin actividad'}</div>
                </div>
                <div class="device-status ${s.isActive ? 'active' : 'inactive'}">${s.isActive ? 'Activa' : (s.revocada ? 'Revocada' : 'Inactiva')}</div>
                ${s.isCurrent ? '<span class="current-badge">Actual</span>' : `<button class="btn btn-ghost btn-xs" data-session-id="${String(s.id).replace(/"/g, '&quot;')}">Cerrar</button>`}
            </div>`).join('');
        list.querySelectorAll('[data-session-id]').forEach(b => b.addEventListener('click', () => endSession(b.dataset.sessionId)));
    } catch (err) {
        list.innerHTML = `<div class="empty-state">${String(err.message || 'No se pudieron cargar las sesiones').replace(/</g, '&lt;')}</div>`;
    }
}

async function loadUserApiKeys() {
    const list = document.getElementById('userApiKeysList');
    if (!list) return;
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
        const res = await fetch(`${API_ROOT}/api/tenant/apikeys`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'No se pudieron cargar las claves API');
        const keys = data.keys || [];
        if (!keys.length) {
            list.innerHTML = '<div style="padding:12px;color:var(--gray);font-size:13px;">Sin claves API creadas.</div>';
            return;
        }
        list.innerHTML = keys.map(k => {
            const clave = String(k.clave || '');
            const masked = clave.length > 14 ? clave.slice(0, 10) + '••••••' + clave.slice(-4) : clave;
            return `<div class="api-key-item" data-key-id="${String(k.id).replace(/"/g, '&quot;')}">
                <div style="flex:1;min-width:0;">
                    <div style="font-weight:600;color:var(--white);font-size:13px;">${String(k.nombre || 'Clave').replace(/</g, '&lt;')}</div>
                    <div style="font-family:monospace;font-size:11px;color:var(--cyan);word-break:break-all;">${masked.replace(/</g, '&lt;')}</div>
                </div>
                <button class="btn btn-ghost btn-xs" data-copy-key="${clave.replace(/"/g, '&quot;')}"><i class="fas fa-copy"></i></button>
                <button class="btn btn-danger btn-xs" data-revoke-key="${String(k.id).replace(/"/g, '&quot;')}"><i class="fas fa-trash"></i></button>
            </div>`;
        }).join('');
        list.querySelectorAll('[data-copy-key]').forEach(b => b.addEventListener('click', () => copyApiKey(b.dataset.copyKey)));
        list.querySelectorAll('[data-revoke-key]').forEach(b => b.addEventListener('click', () => revokeApiKey(b.dataset.revokeKey)));
    } catch (err) {
        list.innerHTML = `<div style="padding:12px;color:var(--red);font-size:13px;">${String(err.message).replace(/</g, '&lt;')}</div>`;
    }
}

async function exportUserData() {
    if (!profileUserId) { showToast('Usuario no identificado', 'error'); return; }
    try {
        const user = await fetchUserProfile(profileUserId);
        if (!user) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(user, null, 2)], { type: 'application/json' }));
        a.download = 'usuario_' + profileUserId.slice(0, 12) + '.json';
        document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(a.href);
        showToast('Datos del usuario exportados', 'success');
    } catch (err) { showToast('No se pudo exportar: ' + err.message, 'error'); }
}

function printProfile() {
    window.print();
}

// ── Initialize ─────────────────────────────────────
window.addEventListener('load', () => {
    setTimeout(() => {
        document.querySelectorAll('.reveal').forEach((el, i) => {
            setTimeout(() => el.classList.add('in'), i * 50);
        });
    }, 100);
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'e') { e.preventDefault(); toggleEditMode(); }
    if (e.ctrlKey && e.key === 's' && editMode) { e.preventDefault(); saveAllChanges(); }
    if (e.ctrlKey && e.key === 'i') { e.preventDefault(); impersonateUser(); }
    if (e.ctrlKey && e.key === 'r') { e.preventDefault(); openModal('resetPasswordModal'); }
});