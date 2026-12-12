import '../../styles/admin/admin-user-management.css';
import {
  getAdminUsers, createAdminUser, getAdminUser, updateAdminUser,
  setAdminUserStatus, getAdminUserActivity
} from '../../services/admin-user-service.js';

const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const date = (value) => value ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : 'â€”';
const num = (value) => new Intl.NumberFormat('id-ID').format(Number(value || 0));
const pathFor = (route) => route.path || '/admin/pengguna';

export async function mountAdminUsersPage({ root, route, navigate }) {
  if (!root) return () => {};
  let page = 1, limit = 20, search = '', level = '', status = 'all', sort = 'newest', timer, busy = false;
  let capabilities = { username: false, status: false };
  const id = route.params?.id;
  const go = (path) => navigate(path);
  const notice = (message, bad = false) => {
    let box = root.querySelector('[data-user-notice]');
    if (!box) { box = document.createElement('div'); box.dataset.userNotice = ''; root.prepend(box); }
    box.className = `sq-user-notice ${bad ? 'is-error' : 'is-success'}`;
    box.textContent = message;
    window.setTimeout(() => box?.remove(), 5000);
  };
  const shell = (title, subtitle, action = '') => `<section class="sq-users-page"><div class="sq-users-crumb"><a href="/dashboard/admin" data-user-link="/dashboard/admin">Admin</a><span>/</span><a href="/admin/pengguna" data-user-link="/admin/pengguna">Manajemen Pengguna</a>${title === 'Manajemen Pengguna' ? '' : `<span>/</span><b>${esc(title)}</b>`}</div><header class="sq-users-header"><div><p class="sq-admin-eyebrow">PENGELOLAAN AKUN SISWA</p><h1>${esc(title)}</h1><p>${esc(subtitle)}</p></div>${action}</header><div data-user-notice></div><div data-user-view></div></section>`;
  const buttonLink = (href, text, cls = 'sq-user-btn') => `<a class="${cls}" href="${href}" data-user-link="${href}">${text}</a>`;
  const migrationHint = 'Username dan status akun belum tersedia. Terapkan migration database/migrations/001_user_management.sql untuk mengaktifkannya.';

  async function renderList() {
    root.innerHTML = shell('Manajemen Pengguna', 'Kelola akun siswa, pantau informasi pengguna, dan atur status akun yang terdaftar di SciQuest7.', buttonLink('/admin/pengguna/tambah', '+ Tambah Pengguna', 'sq-user-btn sq-user-btn--primary'));
    const view = root.querySelector('[data-user-view]');
    view.innerHTML = '<div class="sq-user-loading">Memuat data siswaâ€¦</div>';
    try {
      const result = await getAdminUsers({ page, limit, search, level, status, sort });
      capabilities = result.capabilities || capabilities;
      const summary = result.summary || {};
      const rows = result.items || [];
      view.innerHTML = `<div class="sq-user-stats"><article><span>Total siswa</span><strong>${num(summary.total)}</strong><small>Akun terdaftar</small></article><article><span>Siswa aktif</span><strong>${summary.active == null ? 'â€”' : num(summary.active)}</strong><small>${summary.active == null ? 'Perlu migration status' : 'Dapat masuk ke aplikasi'}</small></article><article><span>Siswa nonaktif</span><strong>${summary.inactive == null ? 'â€”' : num(summary.inactive)}</strong><small>${summary.inactive == null ? 'Perlu migration status' : 'Riwayat tetap tersimpan'}</small></article><article><span>Total XP siswa</span><strong>${num(summary.totalXP)}</strong><small>Agregat dari users.total_xp</small></article></div>${!capabilities.status ? `<p class="sq-user-migration-note">${esc(migrationHint)}</p>` : ''}<section class="sq-user-table-card"><form class="sq-user-filters" data-filter><label class="sq-user-search">Cari nama, username, atau email<input name="search" value="${esc(search)}" placeholder="Ketik nama, username, atau email" autocomplete="off"></label><label>Level<select name="level"><option value="">Semua level</option>${Array.from({ length: 20 }, (_, i) => `<option value="${i + 1}" ${level === String(i + 1) ? 'selected' : ''}>Level ${i + 1}</option>`).join('')}</select></label><label>Status<select name="status" ${capabilities.status ? '' : 'disabled'}><option value="all">Semua status</option><option value="active" ${status === 'active' ? 'selected' : ''}>Aktif</option><option value="inactive" ${status === 'inactive' ? 'selected' : ''}>Nonaktif</option></select></label><label>Registrasi<select name="sort"><option value="newest" ${sort === 'newest' ? 'selected' : ''}>Terbaru</option><option value="oldest" ${sort === 'oldest' ? 'selected' : ''}>Terlama</option></select></label><button type="reset" class="sq-user-btn sq-user-btn--quiet">Reset</button></form><div class="sq-user-table-scroll"><table class="sq-user-table"><thead><tr><th>ID</th><th>Nama siswa</th><th>Username</th><th>Email</th><th>Registrasi</th><th>Level</th><th>Total XP</th><th>Status</th><th>Aksi</th></tr></thead><tbody>${rows.length ? rows.map((user) => `<tr><td>#${user.id}</td><td><strong>${esc(user.name)}</strong></td><td>${esc(user.username || (capabilities.username ? 'â€”' : 'Tidak tersedia'))}</td><td>${esc(user.email)}</td><td>${esc(date(user.createdAt))}</td><td><span class="sq-user-level">Lv. ${user.level}</span></td><td>${num(user.totalXP)} XP</td><td>${user.isActive == null ? '<span class="sq-user-status is-unknown">Tidak tersedia</span>' : `<span class="sq-user-status ${user.isActive ? 'is-active' : 'is-inactive'}">${user.isActive ? 'Aktif' : 'Nonaktif'}</span>`}</td><td class="sq-user-actions">${buttonLink(`/admin/pengguna/${user.id}`, 'Detail', 'sq-user-action')} ${buttonLink(`/admin/pengguna/${user.id}/edit`, 'Edit', 'sq-user-action')} ${capabilities.status ? `<button class="sq-user-action" data-row-status="${!user.isActive}" data-user-id="${user.id}">${user.isActive ? 'Nonaktifkan' : 'Aktifkan'}</button>` : ''}</td></tr>`).join('') : `<tr><td colspan="9" class="sq-user-empty">${search || level || status !== 'all' ? 'Tidak ditemukan pengguna yang sesuai dengan pencarian.' : 'Belum ada akun siswa yang terdaftar.'}</td></tr>`}</tbody></table></div><footer class="sq-user-pagination"><span>Menampilkan ${rows.length ? (page - 1) * limit + 1 : 0}â€“${Math.min(page * limit, result.total)} dari ${num(result.total)} siswa</span><div><label>Per halaman <select data-limit><option ${limit === 10 ? 'selected' : ''}>10</option><option ${limit === 20 ? 'selected' : ''}>20</option><option ${limit === 50 ? 'selected' : ''}>50</option></select></label><button data-page="prev" ${page <= 1 ? 'disabled' : ''}>Sebelumnya</button><span>Halaman ${page} / ${Math.max(result.totalPages, 1)}</span><button data-page="next" ${page >= result.totalPages ? 'disabled' : ''}>Berikutnya</button></div></footer></section>`;
      bindFilters(view);
    } catch (error) {
      view.innerHTML = `<div class="sq-user-error"><p>${esc(error.message || 'Daftar siswa gagal dimuat.')}</p><button type="button" data-retry>Ulangi</button></div>`;
    }
  }

  function bindFilters(view) {
    const form = view.querySelector('[data-filter]');
    form.addEventListener('input', (event) => {
      if (event.target.name !== 'search') return;
      search = event.target.value.trim(); page = 1; clearTimeout(timer); timer = setTimeout(renderList, 300);
    });
    form.addEventListener('change', (event) => {
      if (event.target.name === 'level') level = event.target.value;
      if (event.target.name === 'status') status = event.target.value;
      if (event.target.name === 'sort') sort = event.target.value;
      page = 1; renderList();
    });
    form.addEventListener('reset', () => { search = ''; level = ''; status = 'all'; sort = 'newest'; page = 1; setTimeout(renderList); });
    view.querySelector('[data-limit]').addEventListener('change', (event) => { limit = Number(event.target.value); page = 1; renderList(); });
    view.querySelectorAll('[data-page]').forEach((button) => button.addEventListener('click', () => { page += button.dataset.page === 'next' ? 1 : -1; renderList(); }));
  }

  async function renderForm(edit = false) {
    root.innerHTML = shell(edit ? 'Edit Pengguna' : 'Tambah Pengguna', edit ? 'Perbarui informasi dasar akun siswa.' : 'Buat akun siswa baru. Role akun ditetapkan sebagai siswa oleh server.', buttonLink('/admin/pengguna', 'â† Kembali', 'sq-user-btn sq-user-btn--quiet'));
    const view = root.querySelector('[data-user-view]'); view.innerHTML = '<div class="sq-user-loading">Memuat formulirâ€¦</div>';
    try {
      const data = edit ? await getAdminUser(id) : await getAdminUsers({ page: 1, limit: 1 });
      capabilities = data.capabilities || capabilities;
      const user = data.user || {};
      view.innerHTML = `<section class="sq-user-form-card"><form data-user-form novalidate><label>Nama lengkap<input name="name" required maxlength="100" value="${esc(user.name)}"></label>${capabilities.username ? `<label>Username<input name="username" required minlength="3" maxlength="50" pattern="[a-zA-Z0-9._-]+" value="${esc(user.username)}" autocomplete="username"></label>` : `<div class="sq-user-migration-note">${esc(migrationHint)} Username tidak dapat diatur hingga migration diterapkan.</div>`}<label>Email<input type="email" name="email" required maxlength="150" value="${esc(user.email)}" autocomplete="email"></label>${edit ? '' : '<label>Password awal<input type="password" name="password" required minlength="8" maxlength="72" autocomplete="new-password"><small>Minimal 8 karakter. Password akan di-hash sebelum disimpan.</small></label><label>Konfirmasi password<input type="password" name="confirmPassword" required minlength="8" autocomplete="new-password"></label>'}<div class="sq-user-form-feedback" aria-live="polite"></div><div class="sq-user-form-actions"><button type="button" class="sq-user-btn sq-user-btn--quiet" data-cancel>Batal</button><button type="submit" class="sq-user-btn sq-user-btn--primary">${edit ? 'Simpan perubahan' : 'Buat akun siswa'}</button></div></form></section>`;
      const form = view.querySelector('[data-user-form]');
      form.addEventListener('submit', async (event) => {
        event.preventDefault(); if (busy) return; busy = true;
        const feedback = form.querySelector('.sq-user-form-feedback');
        const values = new FormData(form); const payload = { name: String(values.get('name') || '').trim(), email: String(values.get('email') || '').trim() };
        if (capabilities.username) payload.username = String(values.get('username') || '').trim();
        if (!form.reportValidity()) { busy = false; return; }
        if (!edit) { if (values.get('password') !== values.get('confirmPassword')) { feedback.textContent = 'Konfirmasi password tidak sama.'; busy = false; return; } payload.password = values.get('password'); }
        try { const saved = edit ? await updateAdminUser(id, payload) : await createAdminUser(payload); try { sessionStorage.setItem('sq-admin-user-flash', saved.message || 'Perubahan berhasil disimpan.'); } catch {} if (edit) go(`/admin/pengguna/${id}`); else go('/admin/pengguna'); }
        catch (error) { feedback.textContent = error.message || 'Data gagal disimpan.'; }
        finally { busy = false; }
      });
    } catch (error) { view.innerHTML = `<div class="sq-user-error"><p>${esc(error.message || 'Data tidak dapat dimuat.')}</p><button data-retry>Ulangi</button></div>`; }
  }

  async function renderDetail() {
    root.innerHTML = shell('Detail Pengguna', 'Informasi akun dan aktivitas belajar siswa.', `${buttonLink('/admin/pengguna', 'â† Kembali', 'sq-user-btn sq-user-btn--quiet')} ${buttonLink(`/admin/pengguna/${id}/edit`, 'Edit pengguna', 'sq-user-btn sq-user-btn--primary')}`);
    const view = root.querySelector('[data-user-view]'); view.innerHTML = '<div class="sq-user-loading">Memuat data siswaâ€¦</div>';
    try {
      const [data, activity] = await Promise.all([getAdminUser(id), getAdminUserActivity(id)]);
      capabilities = data.capabilities || capabilities; const user = data.user; const learning = data.learning || {};
      view.innerHTML = `<div class="sq-user-profile-card"><span class="sq-user-avatar">${esc(user.name.split(/\s+/).slice(0,2).map((word) => word[0]).join('').toUpperCase())}</span><div><p class="sq-admin-eyebrow">AKUN SISWA Â· #${user.id}</p><h2>${esc(user.name)}</h2><p>${esc(user.email)}${user.username ? ` Â· @${esc(user.username)}` : ''}</p></div><span class="sq-user-status ${user.isActive ? 'is-active' : user.isActive === false ? 'is-inactive' : 'is-unknown'}">${user.isActive == null ? 'Status belum tersedia' : user.isActive ? 'Aktif' : 'Nonaktif'}</span></div><div class="sq-user-detail-grid"><section class="sq-user-detail-card"><p class="sq-admin-eyebrow">INFORMASI AKUN</p><dl><dt>Role</dt><dd>Siswa</dd><dt>Registrasi</dt><dd>${esc(date(user.createdAt))}</dd><dt>Total XP</dt><dd>${num(user.totalXP)} XP</dd><dt>Level</dt><dd>Level ${user.level}</dd></dl>${capabilities.status ? `<button class="sq-user-btn ${user.isActive ? 'sq-user-btn--danger' : 'sq-user-btn--primary'}" data-status="${!user.isActive}">${user.isActive ? 'Nonaktifkan akun' : 'Aktifkan akun'}</button>` : `<p class="sq-user-migration-note">${esc(migrationHint)}</p>`}</section><section class="sq-user-detail-card"><p class="sq-admin-eyebrow">RINGKASAN PEMBELAJARAN</p><div class="sq-user-learning-grid"><div><strong>${num(learning.completedMaterials)}</strong><span>Materi selesai</span></div><div><strong>${num(learning.completedSubchapters)}</strong><span>Submateri selesai</span></div><div><strong>${num(learning.completedChallenges)}</strong><span>Challenge selesai</span></div><div><strong>${num(learning.quizAttempts)}</strong><span>Quiz attempts</span></div><div><strong>${Number(learning.averageQuizScore || 0).toFixed(1)}%</strong><span>Rata-rata quiz</span></div></div></section></div><section class="sq-user-history-card"><p class="sq-admin-eyebrow">RIWAYAT QUIZ</p>${data.quizHistory?.length ? `<div class="sq-user-history-list">${data.quizHistory.map((item) => `<article><div><strong>${esc(item.quizTitle)}</strong><small>${esc(item.chapterTitle)} Â· Attempt ${item.attempt_number}</small></div><span>${Number(item.score).toFixed(1)}% Â· ${item.passed ? 'Lulus' : 'Belum lulus'}</span><time>${esc(date(item.attempted_at))}</time></article>`).join('')}</div>` : '<p class="sq-user-no-history">Belum ada pengerjaan quiz.</p>'}</section><section class="sq-user-history-card"><p class="sq-admin-eyebrow">AKTIVITAS BELAJAR</p>${activity.items?.length ? `<div class="sq-user-history-list">${activity.items.map((item) => `<article><div><strong>${esc(item.title)}</strong><small>${esc(item.type.replace('_', ' '))}${item.detail == null ? '' : ` Â· ${esc(item.detail)}${item.type.startsWith('xp_') ? ' XP' : item.type === 'quiz' || item.type === 'challenge' ? '%' : ''}`}</small></div><time>${esc(date(item.occurredAt))}</time></article>`).join('')}</div>` : '<p class="sq-user-no-history">Belum ada aktivitas belajar.</p>'}</section>`;
    } catch (error) { view.innerHTML = `<div class="sq-user-error"><p>${esc(error.message || 'Data siswa gagal dimuat.')}</p><button data-retry>Ulangi</button></div>`; }
  }

  const onClick = async (event) => {
    const link = event.target.closest('[data-user-link]'); if (link) { event.preventDefault(); go(link.dataset.userLink); return; }
    if (event.target.closest('[data-retry]')) { route.id === 'admin-users' ? renderList() : route.id === 'admin-user-detail' ? renderDetail() : renderForm(route.id === 'admin-user-edit'); return; }
    if (event.target.closest('[data-cancel]')) { go(editOrCreate ? '/admin/pengguna' : `/admin/pengguna/${id}`); return; }
      const rowStatusButton = event.target.closest('[data-row-status]');
      if (rowStatusButton && !busy) {
        const targetId = rowStatusButton.dataset.userId;
        const activate = rowStatusButton.dataset.rowStatus === 'true';
        const confirmed = window.confirm(activate ? 'Aktifkan kembali akun siswa ini?' : 'Nonaktifkan akun siswa ini? Riwayat belajar tetap tersimpan.');
        if (!confirmed) return;
        busy = true;
        try { await setAdminUserStatus(targetId, activate); await renderList(); notice(activate ? 'Akun siswa diaktifkan.' : 'Akun siswa dinonaktifkan.'); }
        catch (error) { notice(error.message || 'Status akun gagal diperbarui.', true); }
        finally { busy = false; }
        return;
      }
      const statusButton = event.target.closest('[data-status]');
    if (statusButton && !busy) { const activate = statusButton.dataset.status === 'true'; const confirmed = window.confirm(activate ? 'Aktifkan kembali akun siswa ini?' : 'Nonaktifkan akun siswa ini? Riwayat belajar akan tetap tersimpan, tetapi akun tidak dapat login.'); if (!confirmed) return; busy = true; try { await setAdminUserStatus(id, activate); await renderDetail(); notice(activate ? 'Akun berhasil diaktifkan.' : 'Akun berhasil dinonaktifkan.'); } catch (error) { notice(error.message || 'Status akun gagal diperbarui.', true); } finally { busy = false; } }
  };
  const editOrCreate = route.id === 'admin-users-create';
  root.addEventListener('click', onClick);
  if (route.id === 'admin-users') await renderList();
  else if (route.id === 'admin-users-create') await renderForm(false);
  else if (route.id === 'admin-user-edit') await renderForm(true);
  else await renderDetail();
  try { const flash = sessionStorage.getItem('sq-admin-user-flash'); if (flash) { sessionStorage.removeItem('sq-admin-user-flash'); notice(flash); } } catch {}
  return () => { clearTimeout(timer); root.removeEventListener('click', onClick); };
}
