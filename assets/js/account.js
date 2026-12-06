/* ============================================================
   KRS virtual pc — 本机账户系统
   纯前端：账号表与每个账号的数据都保存在本机浏览器
   localStorage，不做任何网络传输。
   ------------------------------------------------------------
   键位约定
     krs.accounts.v1            账号表
     krs.session.v1             当前会话 { uid, name, at }
     krs.fs.v1::<scope>         该账号的虚拟磁盘
     krs.prefs.v1::<scope>      该账号的外观偏好
   scope = 账号 id，或 guest（游客）
   ============================================================ */

(function () {
  const ACC_KEY = 'krs.accounts.v1';
  const SES_KEY = 'krs.session.v1';
  const LEGACY_FS = 'krs.fs.v1';
  const LEGACY_PREFS = 'krs.prefs.v1';
  const CONSENT_VERSION = '2026-12-06';
  const GUEST = 'guest';

  const read = (k, fallback) => {
    try {
      const raw = localStorage.getItem(k);
      if (raw == null) return fallback;
      const v = JSON.parse(raw);
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  };
  const write = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
  };

  function accounts() {
    const a = read(ACC_KEY, []);
    return Array.isArray(a) ? a : [];
  }
  function saveAccounts(list) { write(ACC_KEY, list); }

  function rid(n) {
    const bytes = new Uint8Array(n || 8);
    (window.crypto || {}).getRandomValues
      ? window.crypto.getRandomValues(bytes)
      : bytes.forEach((_, i) => { bytes[i] = Math.floor(Math.random() * 256); });
    return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  /* ---------- 口令散列 ---------- */
  async function derive(pwd, salt) {
    const subtle = (window.crypto || {}).subtle;
    if (!subtle || !subtle.importKey) return weakHash(pwd + ':' + salt);
    try {
      const enc = new TextEncoder();
      const key = await subtle.importKey('raw', enc.encode(pwd), 'PBKDF2', false, ['deriveBits']);
      const saltBytes = Uint8Array.from((salt.match(/.{2}/g) || []).map(h => parseInt(h, 16)));
      const bits = await subtle.deriveBits(
        { name: 'PBKDF2', salt: saltBytes, iterations: 1200, hash: 'SHA-256' }, key, 256
      );
      return Array.from(new Uint8Array(bits)).map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (e) {
      return weakHash(pwd + ':' + salt);
    }
  }
  // 非安全上下文（例如局域网 http）没有 SubtleCrypto 时的降级散列
  function weakHash(str) {
    let h1 = 0x811c9dc5, h2 = 0x1000193;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      h1 = (h1 ^ c) * 0x01000193 >>> 0;
      h2 = (h2 + c * (i + 7)) >>> 0;
    }
    return ('w' + h1.toString(16) + h2.toString(16)).padEnd(64, '0');
  }

  /* ---------- 会话 ---------- */
  function session() { return read(SES_KEY, null); }

  function current() {
    const s = session();
    if (!s || !s.uid) return null;
    if (s.uid === GUEST) return { uid: GUEST, name: '游客', guest: true };
    const u = accounts().find(x => x.id === s.uid);
    if (!u) return null;
    return { uid: u.id, name: u.name, guest: false, createdAt: u.createdAt, lastLogin: u.lastLogin };
  }

  function scopeOf(uid) { return uid || GUEST; }

  /* 首次使用 guests 作用域时，把旧版无后缀数据迁过来，避免老用户丢文件 */
  function migrateLegacy() {
    try {
      const guestFs = localStorage.getItem('krs.fs.v1::' + GUEST);
      if (!guestFs) {
        const legacy = localStorage.getItem(LEGACY_FS);
        if (legacy) localStorage.setItem('krs.fs.v1::' + GUEST, legacy);
      }
      const guestPrefs = localStorage.getItem('krs.prefs.v1::' + GUEST);
      if (!guestPrefs) {
        const lp = localStorage.getItem(LEGACY_PREFS);
        if (lp) localStorage.setItem('krs.prefs.v1::' + GUEST, lp);
      }
    } catch (e) {}
  }

  /* 当前页面的数据作用域（fs.js / desktop.js 读取） */
  function applyScope(uid) {
    window.KRS_SCOPE = scopeOf(uid);
  }

  const boot = session();
  applyScope(boot && boot.uid ? boot.uid : null);
  if (!boot) migrateLegacy();

  /* ---------- 注册 / 登录 ---------- */
  function validateName(name) {
    const n = String(name || '').trim();
    if (n.length < 2) return '用户名至少 2 个字符';
    if (n.length > 16) return '用户名最多 16 个字符';
    if (!/^[\w\u4e00-\u9fa5·.-]+$/.test(n)) return '用户名只能包含中英文、数字、下划线';
    return '';
  }

  async function register(name, password, password2, agreed) {
    const n = String(name || '').trim();
    const err = validateName(n);
    if (err) return { ok: false, message: err };
    if (String(password || '').length < 6) return { ok: false, message: '密码至少 6 位' };
    if (String(password) !== String(password2)) return { ok: false, message: '两次输入的密码不一致' };
    if (!agreed) return { ok: false, message: '需要先勾选同意用户协议与免责声明' };
    const list = accounts();
    if (list.some(u => u.name.toLowerCase() === n.toLowerCase())) {
      return { ok: false, message: '这个用户名已被占用' };
    }
    const salt = rid(16);
    const hash = await derive(String(password), salt);
    const user = {
      id: rid(10),
      name: n,
      salt,
      hash,
      createdAt: Date.now(),
      lastLogin: Date.now(),
      consent: { version: CONSENT_VERSION, at: Date.now(), terms: true, privacy: true, disclaimer: true }
    };
    list.push(user);
    saveAccounts(list);
    start(user.id, n);
    return { ok: true, user };
  }

  async function login(name, password) {
    const n = String(name || '').trim();
    if (!n) return { ok: false, message: '请输入用户名' };
    const list = accounts();
    const user = list.find(u => u.name.toLowerCase() === n.toLowerCase());
    if (!user) return { ok: false, message: '没有找到这个用户名，请先注册' };
    const hash = await derive(String(password || ''), user.salt);
    if (hash !== user.hash) return { ok: false, message: '密码不正确' };
    user.lastLogin = Date.now();
    saveAccounts(list);
    start(user.id, user.name);
    return { ok: true, user };
  }

  function start(uid, name) {
    write(SES_KEY, { uid, name, at: Date.now() });
    applyScope(uid);
  }

  function guest() {
    start(GUEST, '游客');
    return { ok: true, guest: true };
  }

  function logout() {
    try { localStorage.removeItem(SES_KEY); } catch (e) {}
  }

  function rename(id, newName) {
    const list = accounts();
    const u = list.find(x => x.id === id);
    if (!u) return { ok: false, message: '账号不存在' };
    const n = String(newName || '').trim();
    const err = validateName(n);
    if (err) return { ok: false, message: err };
    if (list.some(x => x.id !== id && x.name.toLowerCase() === n.toLowerCase())) {
      return { ok: false, message: '这个用户名已被占用' };
    }
    u.name = n;
    saveAccounts(list);
    const s = session();
    if (s && s.uid === id) write(SES_KEY, { ...s, name: n });
    return { ok: true };
  }

  async function changePassword(id, oldPwd, newPwd) {
    const list = accounts();
    const u = list.find(x => x.id === id);
    if (!u) return { ok: false, message: '账号不存在' };
    const h = await derive(String(oldPwd || ''), u.salt);
    if (h !== u.hash) return { ok: false, message: '原密码不正确' };
    if (String(newPwd || '').length < 6) return { ok: false, message: '新密码至少 6 位' };
    u.salt = rid(16);
    u.hash = await derive(String(newPwd), u.salt);
    saveAccounts(list);
    return { ok: true };
  }

  function removeAccount(id) {
    if (!id || id === GUEST) return { ok: false, message: '游客空间不能删除' };
    const list = accounts().filter(u => u.id !== id);
    saveAccounts(list);
    try {
      localStorage.removeItem('krs.fs.v1::' + id);
      localStorage.removeItem('krs.prefs.v1::' + id);
    } catch (e) {}
    const s = session();
    if (s && s.uid === id) logout();
    return { ok: true };
  }

  /* ---------- 数据体积 / 导出 ---------- */
  function bytesOfScope(uid) {
    const k = 'krs.fs.v1::' + scopeOf(uid);
    try { return (localStorage.getItem(k) || '').length; } catch (e) { return 0; }
  }

  function allScopes() {
    const out = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || k.indexOf('krs.fs.v1::') !== 0) continue;
        const scope = k.slice('krs.fs.v1::'.length);
        const u = accounts().find(x => x.id === scope);
        out.push({
          scope,
          name: u ? u.name : (scope === GUEST ? '游客' : '未识别'),
          bytes: (localStorage.getItem(k) || '').length
        });
      }
    } catch (e) {}
    return out;
  }

  function exportScope(uid) {
    const scope = scopeOf(uid);
    return JSON.stringify({
      app: 'KRS virtual pc',
      scope,
      exportedAt: new Date().toISOString(),
      fs: read('krs.fs.v1::' + scope, null),
      prefs: read('krs.prefs.v1::' + scope, null)
    }, null, 2);
  }

  function importScope(uid, text) {
    let obj;
    try { obj = JSON.parse(text); } catch (e) { return { ok: false, message: '不是有效的备份文件' }; }
    if (!obj || !obj.fs || obj.fs.type !== 'folder') return { ok: false, message: '备份里没有可用的虚拟磁盘' };
    const scope = scopeOf(uid);
    write('krs.fs.v1::' + scope, obj.fs);
    if (obj.prefs) write('krs.prefs.v1::' + scope, obj.prefs);
    return { ok: true };
  }

  function wipeScope(uid) {
    const scope = scopeOf(uid);
    try {
      localStorage.removeItem('krs.fs.v1::' + scope);
      localStorage.removeItem('krs.prefs.v1::' + scope);
    } catch (e) {}
    return { ok: true };
  }

  window.KRS_ACCOUNT = {
    GUEST, CONSENT_VERSION,
    accounts, current, session, scopeOf,
    register, login, guest, logout, start,
    rename, changePassword, removeAccount,
    allScopes, bytesOfScope, exportScope, importScope, wipeScope,
    applyScope
  };
})();
