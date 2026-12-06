/* ============================================================
   KRS virtual pc — 桌面内核
   启动 / 壁纸 / 主题 / 窗口管理 / 任务栏 / 开始菜单
   ============================================================ */

(function () {
  const PREFS_KEY = 'krs.prefs.v1::' + (window.KRS_SCOPE || 'guest');
  const SESSION_KEY = 'krs.session';

  const defaults = { theme: 'dark', wallpaper: 'bloom', accent: '#0a84ff', gateway: '' };

  function loadPrefs() {
    try {
      return Object.assign({}, defaults, JSON.parse(localStorage.getItem(PREFS_KEY) || '{}'));
    } catch (e) { return Object.assign({}, defaults); }
  }
  let prefs = loadPrefs();

  function savePrefs() {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) {}
  }

  /* ================= 壁纸（内联 SVG，无外部资源） ================= */
  function svgWrap(inner) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">${inner}</svg>`;
  }

  const WALLS = {
    bloom: {
      name: '极光花',
      svg: svgWrap(`
        <defs>
          <radialGradient id="b1" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#6aa8ff" stop-opacity=".95"/>
            <stop offset="55%" stop-color="#2f5cff" stop-opacity=".55"/>
            <stop offset="100%" stop-color="#101a3a" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="b2" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#b07bff" stop-opacity=".9"/>
            <stop offset="60%" stop-color="#6a3cff" stop-opacity=".4"/>
            <stop offset="100%" stop-color="#1a1030" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="b3" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#38e0e8" stop-opacity=".75"/>
            <stop offset="100%" stop-color="#0a5c66" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#070c1e"/>
            <stop offset="55%" stop-color="#0b1030"/>
            <stop offset="100%" stop-color="#060a16"/>
          </linearGradient>
        </defs>
        <rect width="1920" height="1080" fill="url(#bg)"/>
        <g transform="translate(1210 470)">
          ${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `
            <ellipse cx="0" cy="0" rx="430" ry="150" fill="url(#b1)" opacity=".5"
              transform="rotate(${a}) translate(210 0)"/>`).join('')}
          <circle r="230" fill="url(#b2)" opacity=".55"/>
          <circle r="120" fill="url(#b3)" opacity=".7"/>
        </g>
        <g transform="translate(420 720)" opacity=".8">
          ${[0, 60, 120, 180, 240, 300].map(a => `
            <ellipse cx="0" cy="0" rx="300" ry="110" fill="url(#b2)" opacity=".35"
              transform="rotate(${a}) translate(150 0)"/>`).join('')}
        </g>
        <circle cx="1600" cy="880" r="300" fill="url(#b3)" opacity=".28"/>
        <rect width="1920" height="1080" fill="url(#bg)" opacity=".18"/>`)
    },

    flow: {
      name: '流光',
      svg: svgWrap(`
        <defs>
          <linearGradient id="fg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#040611"/>
            <stop offset="50%" stop-color="#0a0f2a"/>
            <stop offset="100%" stop-color="#05070f"/>
          </linearGradient>
          <linearGradient id="l1" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#0a84ff" stop-opacity="0"/>
            <stop offset="45%" stop-color="#39a5ff" stop-opacity=".9"/>
            <stop offset="100%" stop-color="#7b5bff" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="l2" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#7b5bff" stop-opacity="0"/>
            <stop offset="50%" stop-color="#b06bff" stop-opacity=".7"/>
            <stop offset="100%" stop-color="#0a84ff" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <rect width="1920" height="1080" fill="url(#fg)"/>
        ${[0,1,2,3,4,5,6].map(i => `
          <path d="M -100 ${180 + i * 120} C 500 ${40 + i * 120}, 1100 ${420 + i * 110}, 2020 ${120 + i * 125}"
            stroke="url(#l1)" stroke-width="${2 + (i % 3)}" fill="none" opacity="${.65 - i * .06}"/>
          <path d="M -100 ${260 + i * 110} C 620 ${520 + i * 90}, 1200 ${60 + i * 120}, 2020 ${380 + i * 95}"
            stroke="url(#l2)" stroke-width="${1.5 + (i % 2)}" fill="none" opacity="${.5 - i * .05}"/>`).join('')}
        <circle cx="1500" cy="240" r="420" fill="#0a84ff" opacity=".10"/>
        <circle cx="360" cy="880" r="360" fill="#7b5bff" opacity=".10"/>`)
    },

    mesh: {
      name: '网格',
      svg: svgWrap(`
        <defs>
          <radialGradient id="m1" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stop-color="#1e6bff" stop-opacity=".75"/>
            <stop offset="100%" stop-color="#1e6bff" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="m2" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stop-color="#a259ff" stop-opacity=".65"/>
            <stop offset="100%" stop-color="#a259ff" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="m3" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stop-color="#00c8b4" stop-opacity=".55"/>
            <stop offset="100%" stop-color="#00c8b4" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="1920" height="1080" fill="#080b18"/>
        <ellipse cx="380" cy="300" rx="620" ry="520" fill="url(#m1)"/>
        <ellipse cx="1500" cy="220" rx="560" ry="480" fill="url(#m2)"/>
        <ellipse cx="1180" cy="940" rx="640" ry="460" fill="url(#m3)"/>
        <ellipse cx="820" cy="620" rx="480" ry="380" fill="url(#m1)" opacity=".45"/>
        <g opacity=".14">
          ${Array.from({length: 24}).map((_, i) => `<line x1="${i*84}" y1="0" x2="${i*84}" y2="1080" stroke="#9fc4ff" stroke-width="1"/>`).join('')}
          ${Array.from({length: 14}).map((_, i) => `<line x1="0" y1="${i*84}" x2="1920" y2="${i*84}" stroke="#9fc4ff" stroke-width="1"/>`).join('')}
        </g>`)
    },

    dusk: {
      name: '暮色',
      svg: svgWrap(`
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0a0e24"/>
            <stop offset="45%" stop-color="#232a5c"/>
            <stop offset="78%" stop-color="#5a3a76"/>
            <stop offset="100%" stop-color="#20182e"/>
          </linearGradient>
          <radialGradient id="sun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ffd9a0" stop-opacity=".95"/>
            <stop offset="40%" stop-color="#ff9f6a" stop-opacity=".55"/>
            <stop offset="100%" stop-color="#ff7b5a" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="1920" height="1080" fill="url(#sky)"/>
        <circle cx="1280" cy="760" r="420" fill="url(#sun)"/>
        <circle cx="1280" cy="760" r="120" fill="#ffe6bd" opacity=".55"/>
        <path d="M0 820 L 260 620 L 520 760 L 760 540 L 1080 790 L 1380 640 L 1660 800 L 1920 680 L 1920 1080 L 0 1080 Z"
          fill="#101426" opacity=".85"/>
        <path d="M0 900 L 340 740 L 620 860 L 900 700 L 1240 880 L 1600 760 L 1920 860 L 1920 1080 L 0 1080 Z"
          fill="#080b18" opacity=".95"/>
        <g opacity=".5">
          ${Array.from({length: 60}).map(() => {
            const x = Math.round(Math.random() * 1920), y = Math.round(Math.random() * 520);
            const r = Math.random() * 1.6 + 0.4;
            return `<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="#dfe8ff" opacity="${(0.2 + Math.random() * 0.6).toFixed(2)}"/>`;
          }).join('')}
        </g>`)
    }
  };

  const urlOf = svg => "url('data:image/svg+xml," + encodeURIComponent(svg) + "')";

  window.KRS_WALLPAPERS = {
    bloom: { label: '极光花', preview: urlOf(WALLS.bloom.svg) },
    flow: { label: '流光', preview: urlOf(WALLS.flow.svg) },
    mesh: { label: '网格', preview: urlOf(WALLS.mesh.svg) },
    dusk: { label: '暮色', preview: urlOf(WALLS.dusk.svg) }
  };

  /* ================= 外观应用 ================= */
  function hexToRgba(hex, a) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!m) return `rgba(10,132,255,${a})`;
    return `rgba(${parseInt(m[1], 16)},${parseInt(m[2], 16)},${parseInt(m[3], 16)},${a})`;
  }

  function applyAppearance() {
    document.documentElement.dataset.theme = prefs.theme;
    document.documentElement.style.setProperty('--krs-accent', prefs.accent);
    document.documentElement.style.setProperty('--krs-accent-soft', hexToRgba(prefs.accent, 0.14));
    const wall = WALLS[prefs.wallpaper] || WALLS.bloom;
    const wp = document.getElementById('wallpaper');
    if (wp) wp.style.backgroundImage = urlOf(wall.svg);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', prefs.theme === 'dark' ? '#0b0d12' : '#f3f5f9');
  }

  window.KRS_PREFS = prefs;
  window.KRS_setWallpaper = id => { if (WALLS[id]) { prefs.wallpaper = id; savePrefs(); applyAppearance(); } };
  window.KRS_setAccent = c => { prefs.accent = c; savePrefs(); applyAppearance(); };
  window.KRS_setGateway = url => { prefs.gateway = url || ''; savePrefs(); };
  window.KRS_toggleTheme = () => {
    prefs.theme = prefs.theme === 'dark' ? 'light' : 'dark';
    savePrefs(); applyAppearance();
  };

  /* ================= 工具 ================= */
  const pad = n => String(n).padStart(2, '0');
  const $ = s => document.querySelector(s);

  function toast(msg) {
    let host = $('.toasts');
    if (!host) {
      host = document.createElement('div');
      host.className = 'toasts';
      document.getElementById('desktop').appendChild(host);
    }
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<b>KRS virtual pc</b>${msg}`;
    host.appendChild(t);
    setTimeout(() => {
      t.style.transition = 'opacity .3s, transform .3s';
      t.style.opacity = '0';
      t.style.transform = 'translateX(12px)';
      setTimeout(() => t.remove(), 320);
    }, 3200);
  }
  window.KRS_toast = toast;

  /* ================= 窗口管理 ================= */
  const wins = [];
  let zTop = 10;
  let cascade = 0;

  const layer = document.getElementById('winLayer');
  const desktop = document.getElementById('desktop');

  function createWin(appId, opts) {
    const factory = window.KRS_APPS[appId];
    if (!factory) { toast('应用不存在：' + appId); return null; }
    let app;
    try {
      app = factory(opts || {});
    } catch (e) {
      toast('应用初始化失败：' + e.message);
      console.error(e);
      return null;
    }

    const id = 'w' + Math.random().toString(36).slice(2, 8);
    const el = document.createElement('div');
    el.className = 'win';
    el.id = id;
    el.style.setProperty('--w', (app.w || 860) + 'px');
    el.style.setProperty('--h', (app.h || 560) + 'px');

    const ww = Math.min(app.w || 860, window.innerWidth - 24);
    const wh = Math.min(app.h || 560, window.innerHeight - 90);
    const baseLeft = Math.max(12, (window.innerWidth - ww) / 2);
    const baseTop = Math.max(12, (window.innerHeight - 56 - wh) / 2);
    const off = (cascade++ % 6) * 26;
    el.style.left = Math.min(baseLeft + off, window.innerWidth - ww - 12) + 'px';
    el.style.top = Math.min(baseTop + off, window.innerHeight - wh - 70) + 'px';

    el.innerHTML = `
      <div class="win-bar">
        <span class="win-ico">${window.KRS_icon(app.icon || "window", 16)}</span>
        <span class="win-title">${app.title || appId}</span>
        <div class="win-ctrl">
          <button data-act="min" title="最小化">—</button>
          <button data-act="max" title="最大化">□</button>
          <button data-act="close" title="关闭">✕</button>
        </div>
      </div>
      <div class="win-body"></div>
      <div class="win-resize" title="调整大小"></div>`;

    layer.appendChild(el);

    const rec = { id, appId, el, title: app.title || appId, icon: app.icon || 'window', minimized: false, maximized: false };
    wins.push(rec);

    const body = el.querySelector('.win-body');
    const titleEl = el.querySelector('.win-title');

    const api = {
      close: () => closeWin(rec),
      setTitle: t => { if (t) { titleEl.textContent = t; rec.title = t; } },
      toast,
      el
    };

    try {
      app.mount(body, api, opts || {});
    } catch (e) {
      body.innerHTML = `<div class="empty"><span style="font-size:2rem">⚠️</span><span>应用启动失败：${e.message}</span></div>`;
      console.error(e);
    }

    focusWin(rec);

    el.querySelector('.win-ctrl').addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const act = b.dataset.act;
      if (act === 'close') closeWin(rec);
      if (act === 'min') { rec.minimized = true; el.classList.add('minimized'); syncTaskbar(); }
      if (act === 'max') toggleMax(rec);
    });

    el.querySelector('.win-bar').addEventListener('dblclick', e => {
      if (!e.target.closest('.win-ctrl')) toggleMax(rec);
    });

    dragify(rec);
    resizeify(rec);

    el.addEventListener('pointerdown', () => focusWin(rec), true);

    syncTaskbar();
    return rec;
  }
  window.KRS_openApp = (id, opts) => createWin(id, opts);

  function focusWin(rec) {
    zTop++;
    rec.el.style.zIndex = zTop;
    if (rec.minimized) { rec.minimized = false; rec.el.classList.remove('minimized'); }
    wins.forEach(w => w.el.classList.toggle('focused', w === rec));
    syncTaskbar();
  }

  function closeWin(rec) {
    rec.el.classList.add('closing');
    setTimeout(() => {
      rec.el.remove();
      const i = wins.indexOf(rec);
      if (i >= 0) wins.splice(i, 1);
      syncTaskbar();
    }, 170);
  }

  function toggleMax(rec) {
    rec.maximized = !rec.maximized;
    rec.el.classList.toggle('maximized', rec.maximized);
    if (!rec.maximized) {
      rec.el.style.left = Math.max(10, (window.innerWidth - parseInt(rec.el.style.getPropertyValue('--w'), 10)) / 2) + 'px';
      rec.el.style.top = '40px';
    }
  }

  function dragify(rec) {
    const bar = rec.el.querySelector('.win-bar');
    let sx = 0, sy = 0, ox = 0, oy = 0, on = false;

    bar.addEventListener('pointerdown', e => {
      if (e.target.closest('.win-ctrl')) return;
      if (rec.maximized) return;
      on = true;
      sx = e.clientX; sy = e.clientY;
      ox = parseFloat(rec.el.style.left) || 0;
      oy = parseFloat(rec.el.style.top) || 0;
      bar.setPointerCapture(e.pointerId);
      focusWin(rec);
    });

    bar.addEventListener('pointermove', e => {
      if (!on) return;
      const nx = Math.min(Math.max(0, ox + e.clientX - sx), window.innerWidth - 80);
      const ny = Math.min(Math.max(0, oy + e.clientY - sy), window.innerHeight - 60);
      rec.el.style.left = nx + 'px';
      rec.el.style.top = ny + 'px';
    });

    const stop = () => { on = false; };
    bar.addEventListener('pointerup', stop);
    bar.addEventListener('pointercancel', stop);
  }

  function resizeify(rec) {
    const handle = rec.el.querySelector('.win-resize');
    let sx = 0, sy = 0, ow = 0, oh = 0, on = false;
    handle.addEventListener('pointerdown', e => {
      if (rec.maximized) return;
      on = true; sx = e.clientX; sy = e.clientY;
      ow = rec.el.offsetWidth; oh = rec.el.offsetHeight;
      handle.setPointerCapture(e.pointerId);
      e.stopPropagation();
    });
    handle.addEventListener('pointermove', e => {
      if (!on) return;
      rec.el.style.width = Math.max(320, ow + e.clientX - sx) + 'px';
      rec.el.style.height = Math.max(220, oh + e.clientY - sy) + 'px';
    });
    const stop = () => { on = false; };
    handle.addEventListener('pointerup', stop);
    handle.addEventListener('pointercancel', stop);
  }

  /* ================= 任务栏状态 ================= */
  function syncTaskbar() {
    const top = wins.reduce((a, b) => (a && parseInt(a.el.style.zIndex) > parseInt(b.el.style.zIndex) ? a : b), null);
    document.querySelectorAll('.tb-app').forEach(btn => {
      const id = btn.dataset.app;
      const running = wins.some(w => w.appId === id && !w.minimized);
      btn.classList.toggle('active', running);
    });
    const startBtn = document.getElementById('startBtn');
    if (startBtn) startBtn.classList.toggle('active', !document.getElementById('startMenu').hidden);
  }

  /* ================= 开始菜单 / 浮层 ================= */
  const startMenu = document.getElementById('startMenu');
  const startBtn = document.getElementById('startBtn');
  const calFlyout = document.getElementById('calFlyout');
  const trayFlyout = document.getElementById('trayFlyout');

  function closeAll(except) {
    if (except !== 'start') startMenu.hidden = true;
    if (except !== 'cal') calFlyout.hidden = true;
    if (except !== 'tray') trayFlyout.hidden = true;
    const ctx = document.getElementById('ctxMenu');
    if (ctx) ctx.hidden = true;
    if (except !== 'tv') {
      const tv = document.querySelector('.taskview');
      if (tv) tv.remove();
    }
    startBtn.setAttribute('aria-expanded', 'false');
    syncTaskbar();
  }

  startBtn.addEventListener('click', e => {
    e.stopPropagation();
    const open = startMenu.hidden;
    closeAll();
    startMenu.hidden = !open;
    startBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      const s = document.getElementById('startSearch');
      setTimeout(() => s.focus(), 80);
    }
    syncTaskbar();
  });

  document.getElementById('searchBtn').addEventListener('click', e => {
    e.stopPropagation();
    closeAll();
    startMenu.hidden = false;
    startBtn.setAttribute('aria-expanded', 'true');
    setTimeout(() => document.getElementById('startSearch').focus(), 80);
  });

  $('#clockBtn').addEventListener('click', e => {
    e.stopPropagation();
    const open = calFlyout.hidden;
    closeAll();
    calFlyout.hidden = !open;
    if (open) renderCalendar();
  });

  $('#trayBtn').addEventListener('click', e => {
    e.stopPropagation();
    const open = trayFlyout.hidden;
    closeAll();
    trayFlyout.hidden = !open;
  });

  document.addEventListener('click', e => {
    if (e.target.closest('.start, .calendar, .tray-panel, #ctxMenu, .win')) return;
    closeAll();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeAll();
  });

  $('#startSearch').addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll('#pinnedGrid .pin').forEach(p => {
      const t = p.textContent.toLowerCase();
      p.style.display = (!q || t.includes(q)) ? '' : 'none';
    });
  });

  /* 开始菜单里的 data-app 委托 */
  startMenu.addEventListener('click', e => {
    const b = e.target.closest('[data-app]');
    if (!b) return;
    closeAll();
    window.KRS_openApp(b.dataset.app, { arg: b.dataset.arg });
  });

  /* 任务栏应用 */
  $('#taskbar').addEventListener('click', e => {
    const b = e.target.closest('.tb-app');
    if (!b) return;
    const appId = b.dataset.app;
    const existing = wins.find(w => w.appId === appId);
    if (existing) {
      if (existing.minimized) focusWin(existing);
      else if (parseInt(existing.el.style.zIndex) === zTop) { existing.minimized = true; existing.el.classList.add('minimized'); syncTaskbar(); }
      else focusWin(existing);
    } else {
      window.KRS_openApp(appId, { arg: b.dataset.arg });
    }
  });

  /* 桌面图标 */
  document.getElementById('desktopIcons').addEventListener('click', e => {
    const b = e.target.closest('[data-app]');
    if (!b) return;
    window.KRS_openApp(b.dataset.app, { arg: b.dataset.arg });
  });

  /* ================= 右键菜单 ================= */
  const ctxMenu = document.getElementById('ctxMenu');
  desktop.addEventListener('contextmenu', e => {
    if (e.target.closest('.win, .taskbar, .start, .icons')) return;
    e.preventDefault();
    ctxMenu.hidden = false;
    ctxMenu.style.left = Math.min(e.clientX, window.innerWidth - 210) + 'px';
    ctxMenu.style.top = Math.min(e.clientY, window.innerHeight - 200) + 'px';
  });

  ctxMenu.addEventListener('click', e => {
    const b = e.target.closest('[data-ctx]');
    if (!b) return;
    const act = b.dataset.ctx;
    ctxMenu.hidden = true;
    if (act === 'refresh') { applyAppearance(); toast('桌面已刷新'); }
    if (act === 'wallpaper') {
      const ids = Object.keys(WALLS);
      const next = ids[(ids.indexOf(prefs.wallpaper) + 1) % ids.length];
      window.KRS_setWallpaper(next);
      toast('壁纸：' + WALLS[next].name);
    }
    if (act === 'theme') window.KRS_toggleTheme();
    if (act === 'display') window.KRS_openApp('settings', { arg: 'personal' });
  });

  /* ================= 任务视图 ================= */
  $('#taskViewBtn').addEventListener('click', e => {
    e.stopPropagation();
    closeAll();
    const existed = document.querySelector('.taskview');
    if (existed) { existed.remove(); return; }
    const tv = document.createElement('div');
    tv.className = 'taskview';
    tv.innerHTML = wins.length
      ? `<div class="tv-grid">${wins.map(w => `
          <button class="tv-card" data-w="${w.id}">
            <span class="tv-bar">${w.title}</span>
            <span class="tv-body">${window.KRS_icon(w.icon || "window", 30)}</span>
          </button>`).join('')}</div>`
      : `<div class="tv-empty">没有打开的窗口<br><small style="opacity:.6">从任务栏或桌面图标启动应用</small></div>`;
    tv.addEventListener('click', ev => {
      if (ev.target === tv) { tv.remove(); return; }
      const card = ev.target.closest('[data-w]');
      if (card) {
        const w = wins.find(x => x.id === card.dataset.w);
        if (w) { focusWin(w); tv.remove(); }
      }
    });
    document.getElementById('desktop').appendChild(tv);
  });

  $('#showDesktop').addEventListener('click', () => {
    wins.forEach(w => { w.minimized = true; w.el.classList.add('minimized'); });
    syncTaskbar();
    toast('已最小化所有窗口');
  });

  /* ================= 时钟 / 日历 ================= */
  function tickClock() {
    const d = new Date();
    const t = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    const dateStr = `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}`;
    const tt = document.getElementById('tbTime');
    if (tt) tt.textContent = t;
    const td = document.getElementById('tbDate');
    if (td) td.textContent = dateStr;

    const lt = document.getElementById('lockTime');
    if (lt) {
      lt.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
      const ld = document.getElementById('lockDate');
      const week = ['星期日','星期一','星期二','星期三','星期四','星期五','星期六'][d.getDay()];
      ld.textContent = `${d.getMonth() + 1} 月 ${d.getDate()} 日，${week}`;
    }
    const calT = document.getElementById('calTime');
    if (calT) calT.textContent = `${t}:${pad(d.getSeconds())}`;
  }

  function renderCalendar() {
    const d = new Date();
    const y = d.getFullYear(), m = d.getMonth();
    document.getElementById('calMonth').textContent = `${y} 年 ${m + 1} 月`;
    const first = new Date(y, m, 1).getDay();
    const days = new Date(y, m + 1, 0).getDate();
    const prevDays = new Date(y, m, 0).getDate();
    const grid = document.getElementById('calGrid');
    let html = ['日','一','二','三','四','五','六'].map(x => `<span class="dow">${x}</span>`).join('');
    for (let i = 0; i < first; i++) {
      html += `<span class="day dim">${prevDays - first + i + 1}</span>`;
    }
    for (let i = 1; i <= days; i++) {
      html += `<span class="day ${i === d.getDate() ? 'today' : ''}">${i}</span>`;
    }
    const fill = (7 - ((first + days) % 7)) % 7;
    for (let i = 1; i <= fill; i++) html += `<span class="day dim">${i}</span>`;
    grid.innerHTML = html;
  }

  /* ================= 音量 ================= */
  const vol = document.getElementById('volRange');
  if (vol) {
    vol.addEventListener('input', () => {
      document.getElementById('volVal').textContent = vol.value;
    });
  }

  /* ================= 锁屏 / 登录 ================= */
  const lock = document.getElementById('lockScreen');
  const shell = document.getElementById('shell');
  const ACC = window.KRS_ACCOUNT;

  function me() { return ACC ? ACC.current() : null; }
  function initial(name) { return (name || 'K').trim().slice(0, 1).toUpperCase(); }

  function paintUser() {
    const u = me();
    const name = u ? u.name : 'KRS';
    const initial = (n) => (n || 'K').trim().slice(0, 1).toUpperCase();
    const av = document.getElementById('lockAvatar');
    if (av) av.textContent = initial(name);
    const chip = document.querySelector('#userChip b');
    if (chip) chip.textContent = name;
    const chipAv = document.querySelector('#userChip .avatar span');
    if (chipAv) chipAv.textContent = initial(name);
    document.querySelectorAll('.avatar').forEach(a => {
      if (a.classList.contains('tiny') || a.id === 'lockAvatar') {
        const sp = a.querySelector('span') || a;
        sp.textContent = initial(name);
      }
    });
  }

  function enterDesktop(instant) {
    lock.classList.add('hidden');
    shell.setAttribute('aria-hidden', 'false');
    paintUser();
    setTimeout(() => {
      if (!instant) {
        const u = me();
        toast(`欢迎回来，${u ? u.name : 'KRS'}。按开始按钮或双击桌面图标开始工作。`);
      }
      syncTaskbar();
    }, 500);
  }

  function showErr(node, text) {
    if (!node) return;
    node.textContent = text || '';
    node.hidden = !text;
  }

  function switchTab(which) {
    const login = which !== 'signup';
    document.getElementById('loginForm').hidden = !login;
    document.getElementById('signupForm').hidden = login;
    document.getElementById('tabLogin').classList.toggle('is-on', login);
    document.getElementById('tabSignup').classList.toggle('is-on', !login);
    showErr(document.getElementById('loginErr'), '');
    showErr(document.getElementById('signupErr'), '');
    const first = document.getElementById(login ? 'loginName' : 'signupName');
    if (first) setTimeout(() => first.focus(), 60);
  }

  function renderChips() {
    const box = document.getElementById('accChips');
    if (!box || !ACC) return;
    const list = ACC.accounts();
    if (!list.length) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = list.slice(-6).map(u =>
      `<button class="acc-chip" type="button" data-name="${u.name.replace(/"/g, '&quot;')}">
         <span class="acc-chip-av">${(u.name || 'K').slice(0, 1).toUpperCase()}</span>
         <span class="acc-chip-name">${u.name}</span>
       </button>`).join('');
    box.onclick = e => {
      const btn = e.target.closest('[data-name]');
      if (!btn) return;
      document.getElementById('loginName').value = btn.dataset.name;
      switchTab('login');
      const pwd = document.getElementById('loginPwd');
      if (pwd) setTimeout(() => pwd.focus(), 60);
    };
  }

  document.getElementById('tabLogin')?.addEventListener('click', () => switchTab('login'));
  document.getElementById('tabSignup')?.addEventListener('click', () => switchTab('signup'));

  document.getElementById('loginForm')?.addEventListener('submit', async e => {
    e.preventDefault();
    if (!ACC) return enterDesktop(false);
    const btn = document.getElementById('loginBtn');
    const name = document.getElementById('loginName').value;
    const pwd = document.getElementById('loginPwd').value;
    btn.disabled = true;
    btn.textContent = '正在验证…';
    const r = await ACC.login(name, pwd);
    if (!r.ok) {
      showErr(document.getElementById('loginErr'), r.message);
      btn.disabled = false;
      btn.textContent = '登录并启动';
      return;
    }
    btn.textContent = '正在启动…';
    setTimeout(() => location.reload(), 650);
  });

  document.getElementById('signupForm')?.addEventListener('submit', async e => {
    e.preventDefault();
    if (!ACC) return;
    const btn = document.getElementById('signupBtn');
    btn.disabled = true;
    btn.textContent = '正在创建…';
    const r = await ACC.register(
      document.getElementById('signupName').value,
      document.getElementById('signupPwd').value,
      document.getElementById('signupPwd2').value,
      document.getElementById('agreeBox').checked
    );
    if (!r.ok) {
      showErr(document.getElementById('signupErr'), r.message);
      btn.disabled = false;
      btn.textContent = '创建账号并进入';
      return;
    }
    btn.textContent = '正在启动…';
    setTimeout(() => location.reload(), 650);
  });

  document.getElementById('guestBtn')?.addEventListener('click', () => {
    if (!ACC) return enterDesktop(false);
    ACC.guest();
    setTimeout(() => location.reload(), 400);
  });

  document.getElementById('pwdEye')?.addEventListener('click', () => {
    const p = document.getElementById('loginPwd');
    if (!p) return;
    p.type = p.type === 'password' ? 'text' : 'password';
    p.focus();
  });

  document.getElementById('lockTheme')?.addEventListener('click', () => {
    window.KRS_toggleTheme();
  });

  document.querySelectorAll('[data-power="sleep"]').forEach(b => {
    b.addEventListener('click', () => toast('演示环境不支持真正休眠'));
  });

  $('#powerBtn').addEventListener('click', () => {
    closeAll();
    if (confirm('注销并回到官网？本机保存的文件不会删除。')) {
      if (ACC) ACC.logout();
      location.href = 'index.html';
    }
  });

  $('#userChip').addEventListener('click', () => {
    closeAll();
    window.KRS_openApp('settings', { arg: 'account' });
  });

  /* ================= 启动 ================= */
  applyAppearance();
  tickClock();
  setInterval(tickClock, 1000);
  renderCalendar();
  renderChips();

  const u0 = me();
  if (u0) {
    lock.classList.add('hidden');
    shell.setAttribute('aria-hidden', 'false');
    paintUser();
    setTimeout(() => { document.getElementById('wallpaper').style.opacity = '1'; }, 0);
  } else {
    shell.setAttribute('aria-hidden', 'true');
    setTimeout(() => {
      const first = document.getElementById('loginName');
      if (first) first.focus();
    }, 300);
  }

  /* 桌面壁纸淡入 */
  const wp = document.getElementById('wallpaper');
  if (wp) {
    wp.style.opacity = '0';
    wp.style.transition = 'opacity .8s ease';
    requestAnimationFrame(() => { wp.style.opacity = '1'; });
  }

  /* 尺寸变化时约束窗口 */
  window.addEventListener('resize', () => {
    wins.forEach(w => {
      if (w.maximized) return;
      const l = parseFloat(w.el.style.left) || 0;
      const t = parseFloat(w.el.style.top) || 0;
      w.el.style.left = Math.min(l, Math.max(0, window.innerWidth - 120)) + 'px';
      w.el.style.top = Math.min(t, Math.max(0, window.innerHeight - 100)) + 'px';
    });
  });

  /* 首次提示 */
  if (!u0) {
    console.log('%cKRS virtual pc','color:#0a84ff;font-size:18px;font-weight:bold');
    console.log('本机账户系统：账号与数据保存在 localStorage，不上传服务器。');
  }
})();
