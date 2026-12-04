const test = require('node:test');
const assert = require('node:assert');
const app = require('../index');
const User = require('../models/User');
const {
  getRoleMeta,
  getNavItems,
  renderNavLinksHtml,
  renderTopBarRightHtml,
  injectDynamicNav
} = require('../views/navHelper');

test('navHelper - getRoleMeta returns proper icons and semantic Turkish labels for all roles', () => {
  const adminMeta = getRoleMeta('admin');
  assert.strictEqual(adminMeta.icon, '');
  assert.ok(adminMeta.label.includes('Admin'));

  const modMeta = getRoleMeta('moderator');
  assert.strictEqual(modMeta.icon, '');
  assert.ok(modMeta.label.includes('Moderatör'));

  const empMeta = getRoleMeta('employer');
  assert.strictEqual(empMeta.icon, '');
  assert.ok(empMeta.label.includes('İşveren'));

  const stuMeta = getRoleMeta('student');
  assert.strictEqual(stuMeta.icon, '');
  assert.ok(stuMeta.label.includes('Öğrenci'));

  const almMeta = getRoleMeta('alumni');
  assert.strictEqual(almMeta.icon, '');
  assert.ok(almMeta.label.includes('Mezun'));

  const defaultMeta = getRoleMeta('unknown_custom_role');
  assert.strictEqual(defaultMeta.icon, '');
  assert.ok(defaultMeta.label.includes('Mezun'));
});

test('navHelper - getNavItems for Guest (unauthenticated) provides only Home, Login, and Register controls', () => {
  const items = getNavItems(null, 'home');
  const labels = items.map(i => i.label);

  assert.ok(labels.includes('Ana Sayfa'));
  assert.ok(labels.includes('Giriş Yap'));
  assert.ok(labels.includes('Kayıt Ol'));

  // Guests MUST NOT see authenticated portal modules, admin, logout, or Swagger
  assert.ok(!labels.includes('Duyurular'));
  assert.ok(!labels.includes('Kariyer Olanakları'));
  assert.ok(!labels.includes('Mezun Rehberi'));
  assert.ok(!labels.some(l => l.includes('Admin')));
  assert.ok(!labels.some(l => l.includes('Çıkış')));
  assert.ok(!labels.some(l => l.includes('Swagger')));
  assert.ok(!labels.some(l => /[👑🛡️👤🚪🔑➕]/.test(l)));
});

test('navHelper - getNavItems for Admin role injects prominent Admin Panel and user pill', () => {
  const adminUser = { id: 1, name: 'Hakan Ural', email: 'admin@istanbul.edu.tr', role: 'admin' };
  const items = getNavItems(adminUser, 'admin');
  const labels = items.map(i => i.label);

  assert.ok(labels.includes('Admin Paneli'));
  assert.ok(items.find(i => i.label === 'Admin Paneli').highlight);
  assert.ok(labels.includes('Profilim'));
  assert.strictEqual(items.find(i => i.label === 'Profilim').href, '/profile');
  assert.ok(labels.includes('Ana Sayfa'));
  assert.ok(labels.includes('Mezun Rehberi'));
  assert.ok(labels.includes('Duyurular'));
  assert.ok(labels.includes('Kariyer Olanakları'));
  assert.ok(labels.includes('Başvuru Süreçleri'));
  assert.ok(labels.some(l => l.includes('Hakan Ural')));
  assert.ok(labels.includes('Çıkış Yap'));

  // Must not have guest auth links
  assert.ok(!labels.includes('Giriş Yap'));
  assert.ok(!labels.includes('Kayıt Ol'));

  // Must not contain informal emojis
  assert.ok(!labels.some(l => /[👑🛡️👤🚪]/.test(l)));
});

test('navHelper - getNavItems provides universal Profilim (/profile) link for all authenticated roles', () => {
  const roles = ['student', 'alumni', 'employer', 'moderator', 'admin'];
  for (const role of roles) {
    const user = { id: 99, name: `Test ${role}`, email: `${role}@istanbul.edu.tr`, role };
    const items = getNavItems(user, 'home');
    const profileItem = items.find(i => i.label === 'Profilim');
    assert.ok(profileItem, `Role ${role} must have 'Profilim' nav link`);
    assert.strictEqual(profileItem.href, '/profile');
  }
});

test('navHelper - getNavItems for Student role contains student-tailored menu labels', () => {
  const studentUser = { id: 2, name: 'Ayşe Yılmaz', email: 'ayse@alumni.edu', role: 'student' };
  const items = getNavItems(studentUser, 'jobs');
  const labels = items.map(i => i.label);

  assert.ok(labels.includes('Profilim'));
  assert.strictEqual(items.find(i => i.label === 'Profilim').href, '/profile');
  assert.ok(labels.includes('İş & Staj'));
  assert.ok(labels.includes('Başvurularım'));
  assert.ok(labels.some(l => l.includes('Ayşe Yılmaz')));
  assert.ok(labels.includes('Çıkış Yap'));

  // Students must not see admin panel or emojis
  assert.ok(!labels.some(l => l.includes('Admin Panel')));
  assert.ok(!labels.some(l => /[👑🎓💼📝👤🚪]/.test(l)));
});

test('navHelper - getNavItems for Employer role includes talent pool and candidate review shortcuts', () => {
  const employerUser = { id: 3, name: 'Bosphorus Tech', email: 'hr@bosphorustech.com', role: 'employer' };
  const items = getNavItems(employerUser, 'jobs');
  const labels = items.map(i => i.label);

  assert.ok(labels.includes('Profilim'));
  assert.strictEqual(items.find(i => i.label === 'Profilim').href, '/profile');
  assert.ok(labels.includes('Kariyer Olanakları'));
  assert.ok(labels.includes('İlan Ver'));
  assert.ok(labels.includes('Adaylar & Başvurular'));
  assert.ok(labels.some(l => l.includes('Bosphorus Tech')));
  assert.ok(labels.includes('Çıkış Yap'));

  assert.ok(!labels.some(l => l.includes('Admin Panel')));
  assert.ok(!labels.some(l => /[👑💼📢📋👤🚪]/.test(l)));
});

test('navHelper - getNavItems for Alumni role includes profile and personal jobs/applications shortcuts', () => {
  const alumniUser = { id: 4, userId: 4, name: 'Can Demir', email: 'can@alumni.edu', role: 'alumni' };
  const items = getNavItems(alumniUser, 'jobs');
  const labels = items.map(i => i.label);

  assert.ok(labels.includes('Profilim'));
  assert.ok(labels.includes('İlanlarım'));
  assert.ok(labels.includes('Başvurularım'));
  assert.ok(labels.some(l => l.includes('Can Demir')));
  assert.ok(labels.includes('Çıkış Yap'));

  const profileItem = items.find(i => i.label === 'Profilim');
  assert.strictEqual(profileItem.href, '/profile');

  const jobsItem = items.find(i => i.label === 'İlanlarım');
  assert.strictEqual(jobsItem.href, '/users/4/jobs');

  assert.ok(!labels.some(l => /[👑🎓💼📝👤🚪]/.test(l)));
});

test('navHelper - renderNavLinksHtml produces accessible HTML markup and active indicator', () => {
  const html = renderNavLinksHtml(null, 'login');
  assert.ok(html.startsWith('<ul class="nav-links"'));
  assert.ok(html.endsWith('</ul>'));
  assert.ok(html.includes('href="/login" class="nav-link active"'));
  assert.ok(html.includes('href="/register"'));
  assert.ok(!html.includes('👑'));
  assert.ok(!html.includes('👤'));
});

test('navHelper - renderTopBarRightHtml renders login buttons for guests and user pill + logout for members', () => {
  const guestHtml = renderTopBarRightHtml(null);
  assert.ok(guestHtml.includes('/login'));
  assert.ok(guestHtml.includes('/register'));
  assert.ok(!guestHtml.includes('Çıkış Yap'));
  assert.ok(!guestHtml.includes('👑'));

  const memberUser = { id: 5, name: 'Zeynep Kaya', email: 'zeynep@alumni.edu', role: 'alumni' };
  const memberHtml = renderTopBarRightHtml(memberUser);
  assert.ok(memberHtml.includes('Zeynep Kaya'));
  assert.ok(memberHtml.includes('Mezun'));
  assert.ok(memberHtml.includes('/profile'));
  assert.ok(memberHtml.includes('Çıkış Yap'));
  assert.ok(memberHtml.includes('/logout'));
  assert.ok(!memberHtml.includes('👑'));
  assert.ok(!memberHtml.includes('👤'));
  assert.ok(!memberHtml.includes('🚪'));
});

test('navHelper - injectDynamicNav updates navigation and top bar in HTML template strings', () => {
  const mockTemplate = `
    <div class="top-bar-inner">
      <div class="top-bar-left">Status</div>
      <div class="top-bar-right">OLD_TOP_BAR</div>
    </div>
    <header class="main-nav">
      <ul class="nav-links">
        <li><a href="/">Old Home</a></li>
      </ul>
    </header>
  `;

  const injected = injectDynamicNav(mockTemplate, {
    currentUser: { id: 1, name: 'Hakan Ural', email: 'admin@istanbul.edu.tr', role: 'admin' },
    activePage: 'users'
  });

  assert.ok(injected.includes('Admin Paneli'));
  assert.ok(injected.includes('Hakan Ural'));
  assert.ok(injected.includes('Çıkış Yap'));
  assert.ok(!injected.includes('OLD_TOP_BAR'));
  assert.ok(!injected.includes('Old Home'));
  assert.ok(!injected.includes('👑'));
  assert.ok(!injected.includes('🛡️'));
  assert.ok(!injected.includes('🚪'));
});

test('Integration - Web requests dynamically reflect authentication state and user roles', async () => {
  const server = app.listen(0);
  const { port } = server.address();

  try {
    // 1. Guest request to /: sees Giriş Yap and Kayıt Ol, no Admin Paneli link, no Çıkış Yap link
    const guestRes = await fetch(`http://127.0.0.1:${port}/`, {
      headers: { Accept: 'text/html' }
    });
    assert.strictEqual(guestRes.status, 200);
    const guestHtml = await guestRes.text();
    const guestMarkup = guestHtml.split('<script>')[0];
    assert.ok(guestMarkup.includes('Giriş Yap'));
    assert.ok(guestMarkup.includes('Kayıt Ol'));
    assert.ok(!guestMarkup.includes('href="/admin"'));
    assert.ok(!guestMarkup.includes('href="/logout"'));

    // 2. Unauthenticated request to /users: redirects to /login (Admin-only alumni directory)
    const unauthUsersRes = await fetch(`http://127.0.0.1:${port}/users`, {
      headers: { Accept: 'text/html' },
      redirect: 'manual'
    });
    assert.strictEqual(unauthUsersRes.status, 302);
    assert.ok(unauthUsersRes.headers.get('location').includes('/login'));

    // 3. Authenticated Admin request to /users: sees Admin Paneli, Çıkış Yap, and NO emojis
    const adminUser = { id: 4, name: 'Admin User', email: 'admin@istanbul.edu.tr', role: 'admin', accountStatus: 'active' };
    const adminToken = User.createSessionToken(adminUser);

    const adminRes = await fetch(`http://127.0.0.1:${port}/users`, {
      headers: {
        Accept: 'text/html',
        Cookie: `session=${adminToken}`
      }
    });
    assert.strictEqual(adminRes.status, 200);
    const adminHtml = await adminRes.text();
    assert.ok(adminHtml.includes('Admin Paneli'));
    assert.ok(adminHtml.includes('Çıkış Yap'));
    assert.ok(!adminHtml.includes('👑'));
    assert.ok(!adminHtml.includes('🛡️'));
    assert.ok(!adminHtml.includes('🚪'));

    // 4. Authenticated Student request to /jobs: sees İş & Staj, Başvurularım, and NO emojis
    const studentUser = { id: 2, name: 'Ayşe Yılmaz', email: 'ayse@alumni.edu', role: 'student', accountStatus: 'active' };
    const studentToken = User.createSessionToken(studentUser);

    const studentRes = await fetch(`http://127.0.0.1:${port}/jobs`, {
      headers: {
        Accept: 'text/html',
        Cookie: `session=${studentToken}`
      }
    });
    assert.strictEqual(studentRes.status, 200);
    const studentHtml = await studentRes.text();
    assert.ok(studentHtml.includes('İş & Staj'));
    assert.ok(studentHtml.includes('Başvurularım'));
    assert.ok(studentHtml.includes('Çıkış Yap'));
    assert.ok(!studentHtml.includes('Admin Paneli'));
    assert.ok(!studentHtml.includes('👑'));
    assert.ok(!studentHtml.includes('🎓'));

    // 5. Authenticated Employer request to /jobs: sees İlan Ver, Adaylar & Başvurular, and NO emojis
    const employerUser = { id: 3, name: 'Tech Employer', email: 'hr@techcorp.com', role: 'employer', accountStatus: 'active' };
    const employerToken = User.createSessionToken(employerUser);

    const employerRes = await fetch(`http://127.0.0.1:${port}/jobs`, {
      headers: {
        Accept: 'text/html',
        Cookie: `session=${employerToken}`
      }
    });
    assert.strictEqual(employerRes.status, 200);
    const employerHtml = await employerRes.text();
    assert.ok(employerHtml.includes('İlan Ver'));
    assert.ok(employerHtml.includes('Adaylar & Başvurular'));
    assert.ok(employerHtml.includes('Çıkış Yap'));
    assert.ok(!employerHtml.includes('Admin Paneli'));
    assert.ok(!employerHtml.includes('👑'));
    assert.ok(!employerHtml.includes('💼'));

    // 6. Static landing pages contain client-side hydration logic
    const indexRes = await fetch(`http://127.0.0.1:${port}/`);
    assert.strictEqual(indexRes.status, 200);
    const indexHtml = await indexRes.text();
    assert.ok(indexHtml.includes('initDynamicNav'));

    const aboutRes = await fetch(`http://127.0.0.1:${port}/about`);
    assert.strictEqual(aboutRes.status, 200);
    const aboutHtml = await aboutRes.text();
    assert.ok(aboutHtml.includes('initDynamicNav'));

  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('User-Specific Pages - GET /profile renders dedicated personal workspace and POST /profile/edit & password work', async () => {
  const server = app.listen(0);
  const { port } = server.address();

  try {
    // 1. Unauthenticated GET /profile redirects to /login?returnUrl=/profile
    const unauthRes = await fetch(`http://127.0.0.1:${port}/profile`, {
      headers: { Accept: 'text/html' },
      redirect: 'manual'
    });
    assert.strictEqual(unauthRes.status, 302);
    assert.ok(unauthRes.headers.get('location').includes('/login'));

    // 2. Authenticated GET /profile renders dedicated personal profile workspace (200 OK)
    const user = { id: 2, name: 'Ayşe Yılmaz', email: 'ayse@alumni.edu', role: 'student', department: 'Industrial Engineering', graduationYear: 2023, accountStatus: 'active' };
    const token = User.createSessionToken(user);

    const authRes = await fetch(`http://127.0.0.1:${port}/profile`, {
      headers: {
        Accept: 'text/html',
        Cookie: `session=${token}`
      }
    });
    assert.strictEqual(authRes.status, 200);
    const authHtml = await authRes.text();
    assert.ok(authHtml.includes('Kişisel Profilim (Ayşe Yılmaz)'));
    assert.ok(authHtml.includes('Profil Bilgileri &amp; Düzenleme'));
    assert.ok(authHtml.includes('İlanlarım'));
    assert.ok(authHtml.includes('Başvurularım'));
    assert.ok(authHtml.includes('Güvenlik &amp; Şifre'));
    assert.ok(authHtml.includes('action="/profile/edit"'));
    assert.ok(authHtml.includes('action="/profile/password"'));

    // 3. Authenticated POST /profile/edit updates profile fields and redirects with updated=1
    const editRes = await fetch(`http://127.0.0.1:${port}/profile/edit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'text/html',
        Cookie: `session=${token}`
      },
      body: new URLSearchParams({
        name: 'Ayşe Yılmaz',
        department: 'Advanced Industrial Engineering',
        graduationYear: '2023',
        title: 'Operations Analyst',
        company: 'Logistics Global',
        isMentor: 'true'
      }),
      redirect: 'manual'
    });
    assert.strictEqual(editRes.status, 302);
    assert.ok(editRes.headers.get('location').includes('/profile?updated=1'));

    // 4. Authenticated POST /profile/password with correct current password succeeds
    const pwdRes = await fetch(`http://127.0.0.1:${port}/profile/password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'text/html',
        Cookie: `session=${token}`
      },
      body: new URLSearchParams({
        currentPassword: 'Alumni2024!',
        newPassword: 'NewSecurePassword123!',
        confirmPassword: 'NewSecurePassword123!'
      }),
      redirect: 'manual'
    });
    assert.strictEqual(pwdRes.status, 302);
    assert.ok(pwdRes.headers.get('location').includes('passwordUpdated=1'));

    // 5. Non-admin student viewing alumni profile /users/2 receives 403 Forbidden (Admin-Only security)
    const studentViewRes = await fetch(`http://127.0.0.1:${port}/users/2`, {
      headers: {
        Accept: 'text/html',
        Cookie: `session=${token}`
      }
    });
    assert.strictEqual(studentViewRes.status, 403);

    // 6. Admin viewing alumni profile /users/2 succeeds with 200 OK
    const adminToken = User.createSessionToken({ id: 1, role: 'admin', accountStatus: 'active' });
    const adminViewRes = await fetch(`http://127.0.0.1:${port}/users/2`, {
      headers: {
        Accept: 'text/html',
        Cookie: `session=${adminToken}`
      }
    });
    assert.strictEqual(adminViewRes.status, 200);
    const directoryHtml = await adminViewRes.text();
    assert.ok(directoryHtml.includes('Detail View'));
  } finally {
    await User.update(2, {
      name: 'Ayşe Yılmaz',
      department: 'Industrial Engineering',
      graduationYear: 2023,
      email: 'ayse@alumni.edu'
    });
    await User.updatePassword(2, 'Alumni2024!');
    await new Promise((resolve) => server.close(resolve));
  }
});
