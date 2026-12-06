/* =========================================================
   KRS virtual pc — 触屏指针与虚拟键盘
   手机/平板上把「手指」变成鼠标：拖动移动光标，轻点左键，
   长按或双指点按右键，双指上下滑动滚轮；键盘面板可发按键与快捷键。
   ========================================================= */
(function () {
  'use strict';

  const touchCapable = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || 'ontouchstart' in window;
  const force = /pad=1/.test(location.search) || localStorage.getItem('krs.pad.force') === '1';
  if (!touchCapable && !force) return;

  const state = {
    on: false,
    x: 0, y: 0,
    kbd: false,
    mods: { ctrl: false, shift: false, alt: false }
  };

  /* ---------- DOM ---------- */
  const cursor = document.createElement('div');
  cursor.id = 'krsCursor';
  cursor.hidden = true;
  cursor.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path d="M4 2.2 L20.2 12.1 L12.6 13.7 L16.7 21.7 L13.9 23 L9.9 15 L4 19.8 Z"
      fill="#ffffff" stroke="#0b0d12" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
  document.body.appendChild(cursor);

  const tools = document.createElement('div');
  tools.id = 'padTools';
  tools.className = 'pad-tools';
  tools.innerHTML = `
    <button class="pad-btn" data-pad="pointer" aria-title="鼠标指针">
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 3h12a2 2 0 0 1 2 2v6a8 8 0 0 1-16 0V5a2 2 0 0 1 2-2Z" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 3v6" stroke="currentColor" stroke-width="1.7"/></svg>
    </button>
    <button class="pad-btn" data-pad="kbd" aria-title="虚拟键盘">
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M8 14h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
    </button>`;
  document.body.appendChild(tools);

  const kbd = document.createElement('div');
  kbd.id = 'vkbd';
  kbd.className = 'vkbd';
  kbd.hidden = true;
  const ROWS = [
    ['Esc', 'Tab', 'Ctrl', 'Shift', 'Alt', '←', '↑', '↓', '→', '⌫', '⏎'],
    ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '@', '[', ']'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', ':', '\\'],
    ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', '-', '_']
  ];
  kbd.innerHTML = `
    ${ROWS.map((row, i) => `<div class="vk-row${i === 1 ? ' vk-indent' : ''}${i === 2 ? ' vk-indent2' : ''}">${
      row.map(k => {
        const cls = ['Ctrl', 'Shift', 'Alt'].includes(k) ? 'vk-key vk-mod' : 'vk-key';
        const mod = ['Ctrl', 'Shift', 'Alt'].includes(k) ? ` data-mod="${k.toLowerCase()}"` : '';
        return `<button type="button" class="${cls}"${mod} data-key="${k}">${k}</button>`;
      }).join('')
    }</div>`).join('')}
    <div class="vk-row vk-extra">
      <button type="button" class="vk-key" data-key="␣">空格</button>
      <button type="button" class="vk-key vk-combo" data-combo="select-all">全选</button>
      <button type="button" class="vk-key vk-combo" data-combo="copy">复制</button>
      <button type="button" class="vk-key vk-combo" data-combo="paste">粘贴</button>
      <button type="button" class="vk-key vk-combo" data-combo="undo">撤销</button>
      <button type="button" class="vk-key vk-combo" data-combo="close-win">关闭窗口</button>
      <button type="button" class="vk-key vk-combo" data-combo="start">开始菜单</button>
    </div>`;
  document.body.appendChild(kbd);

  /* ---------- 光标 ---------- */
  function place() {
    cursor.style.transform = `translate3d(${state.x}px, ${state.y}px, 0)`;
  }
  function center() {
    state.x = Math.round(innerWidth / 2);
    state.y = Math.round(innerHeight / 2);
    place();
  }
  center();
  addEventListener('resize', () => {
    state.x = Math.min(state.x, innerWidth - 4);
    state.y = Math.min(state.y, innerHeight - 4);
    place();
  });

  function hit() {
    const t = document.elementFromPoint(state.x, state.y);
    if (!t || t === cursor || t === tools || tools.contains(t)) return null;
    return t;
  }

  function fire(type, init) {
    const t = hit();
    if (!t) return null;
    const opt = Object.assign({
      bubbles: true, cancelable: true, composed: true, view: window,
      clientX: state.x, clientY: state.y, button: 0, buttons: 1, detail: 1
    }, init || {});
    try {
      if (/^(pointer)/.test(type) && typeof PointerEvent === 'function') {
        t.dispatchEvent(new PointerEvent(type, Object.assign({ pointerId: 1, pointerType: 'mouse', isPrimary: true }, opt)));
      } else {
        t.dispatchEvent(new MouseEvent(type, opt));
      }
    } catch (e) { /* 忽略个别事件构造差异 */ }
    return t;
  }

  function leftClick() {
    fire('pointermove', { buttons: 0 });
    fire('mouseover', { buttons: 0 });
    fire('mousemove', { buttons: 0 });
    fire('pointerdown');
    fire('mousedown');
    fire('pointerup', { buttons: 0 });
    fire('mouseup', { buttons: 0 });
    const t = fire('click', { buttons: 0 });
    if (t) {
      const f = t.closest && t.closest('input, textarea, [contenteditable="true"]');
      if (f && document.activeElement !== f) { try { f.focus(); } catch (e) {} }
    }
  }

  function rightClick() {
    fire('pointerdown', { button: 2, buttons: 2 });
    fire('mousedown', { button: 2, buttons: 2 });
    fire('mouseup', { button: 2, buttons: 2 });
    fire('contextmenu', { button: 2, buttons: 0 });
  }

  function doubleClick() {
    leftClick(); leftClick();
    fire('dblclick', { detail: 2, buttons: 0 });
  }

  function scrollBy(dy) {
    let n = hit();
    fire('wheel', { buttons: 0, deltaY: dy, wheelDelta: -dy });
    while (n && n !== document.body && n !== document.documentElement) {
      const cs = getComputedStyle(n);
      if (/auto|scroll/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 4) {
        n.scrollTop -= dy;
        return;
      }
      n = n.parentElement;
    }
  }

  /* ---------- 触控手势 ---------- */
  let mode = null, sx = 0, sy = 0, startX = 0, startY = 0;
  let moved = 0, twoMoved = 0, twoStart = 0, twoY = 0, longTimer = 0;
  let lastTap = { t: 0, x: 0, y: 0 };

  function ignoreTarget(t) {
    if (!t) return true;
    if (t.closest && t.closest('#padTools, #vkbd')) return true;
    const drag = t.closest && t.closest('.win-bar, .rz, input[type="range"]');
    if (drag && !(t.closest('.win-ctrl'))) return true;
    return false;
  }

  document.addEventListener('touchstart', e => {
    if (!state.on || locked()) return;
    if (ignoreTarget(e.target)) return;
    if (e.touches.length === 1 && !mode) {
      const t = e.touches[0];
      sx = startX = t.clientX; sy = startY = t.clientY;
      mode = 'single'; moved = 0;
      clearTimeout(longTimer);
      longTimer = setTimeout(() => {
        if (mode === 'single' && moved < 10) { rightClick(); mode = 'done'; }
      }, 560);
      e.preventDefault();
    } else if (e.touches.length >= 2 && mode !== 'two') {
      clearTimeout(longTimer);
      mode = 'two'; twoMoved = 0; twoStart = Date.now();
      twoY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      e.preventDefault();
    }
  }, { passive: false, capture: true });

  document.addEventListener('touchmove', e => {
    if (!state.on || !mode || locked()) return;
    if (mode === 'single' && e.touches.length === 1) {
      const t = e.touches[0];
      if (Math.hypot(t.clientX - sx, t.clientY - sy) > 9) moved = 1;
      if (moved) {
        state.x = Math.max(0, Math.min(innerWidth - 2, t.clientX));
        state.y = Math.max(0, Math.min(innerHeight - 2, t.clientY - 36));
        place();
      }
      e.preventDefault();
    } else if (mode === 'two' && e.touches.length >= 2) {
      const y = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      const dy = y - twoY;
      twoY = y;
      if (Math.abs(dy) > 1) { twoMoved = 1; scrollBy(-dy * 1.1); }
      e.preventDefault();
    }
  }, { passive: false, capture: true });

  function endTouch(e) {
    if (!state.on) return;
    clearTimeout(longTimer);
    if (mode === 'single') {
      const t = (e.changedTouches && e.changedTouches[0]) || null;
      if (moved < 10) {
        const now = Date.now();
        if (lastTap.t && now - lastTap.t < 380 && Math.hypot(state.x - lastTap.x, state.y - lastTap.y) < 28) {
          doubleClick(); lastTap.t = 0;
        } else {
          leftClick(); lastTap = { t: now, x: state.x, y: state.y };
        }
      }
    } else if (mode === 'two') {
      if (!twoMoved && Date.now() - twoStart < 280) rightClick();
    }
    mode = null;
  }
  document.addEventListener('touchend', endTouch, { capture: true });
  document.addEventListener('touchcancel', () => { clearTimeout(longTimer); mode = null; }, { capture: true });

  /* ---------- 键盘 ---------- */
  const NAV = { '←': 'ArrowLeft', '→': 'ArrowRight', '↑': 'ArrowUp', '↓': 'ArrowDown', '⏎': 'Enter', '⌫': 'Backspace', '␣': ' ' };
  const CODE = {
    Esc: 'Escape', Tab: 'Tab', Enter: 'Enter', Backspace: 'Backspace', ArrowLeft: 'ArrowLeft',
    ArrowRight: 'ArrowRight', ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ' ': 'Space'
  };

  function target() {
    const a = document.activeElement;
    return (a && a !== document.body) ? a : document.body;
  }

  function insertText(text) {
    const a = document.activeElement;
    if (!a || a === document.body) return false;
    if (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA') {
      const type = (a.getAttribute('type') || '').toLowerCase();
      if (type && !['text', 'search', 'url', 'email', 'password', 'tel', ''].includes(type)) return false;
      const s = a.selectionStart ?? a.value.length;
      const e2 = a.selectionEnd ?? s;
      a.setRangeText(text, s, e2, 'end');
      a.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    }
    if (a.isContentEditable) {
      try { document.execCommand('insertText', false, text); } catch (err) {}
      a.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    }
    return false;
  }

  function backspace() {
    const a = document.activeElement;
    if (!a || a === document.body) return;
    if (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA') {
      const s = a.selectionStart ?? 0, e2 = a.selectionEnd ?? s;
      if (s !== e2) a.setRangeText('', s, e2, 'end');
      else if (s > 0) a.setRangeText('', s - 1, s, 'end');
      a.dispatchEvent(new Event('input', { bubbles: true }));
    } else if (a.isContentEditable) {
      try { document.execCommand('deleteBackward'); } catch (err) {}
    }
  }

  function sendKey(raw) {
    const k = NAV[raw] || raw;
    const mods = { ctrlKey: state.mods.ctrl, shiftKey: state.mods.shift, altKey: state.mods.alt };
    const tgt = target();
    const code = CODE[k] || (k.length === 1 ? 'Key' + k.toUpperCase() : k);
    let handled = false;
    try {
      tgt.dispatchEvent(new KeyboardEvent('keydown', Object.assign({ key: k, code, bubbles: true, cancelable: true }, mods)));
    } catch (err) {}

    if (!state.mods.ctrl && !state.mods.alt) {
      if (k === 'Backspace') backspace();
      else if (k === 'Enter') {
        const a = document.activeElement;
        if (a && a.tagName === 'TEXTAREA') insertText('\n');
        else if (a && a.tagName === 'INPUT') { a.dispatchEvent(new Event('change', { bubbles: true })); a.blur(); }
      }
      else if (k === 'Tab') {
        const list = Array.from(document.querySelectorAll('a[href], button, input, [tabindex="0"]'))
          .filter(x => !x.disabled && x.offsetParent !== null);
        const i = list.indexOf(document.activeElement);
        if (list.length) { list[(i + 1) % list.length].focus(); handled = true; }
      }
      else if (k.length === 1) { insertText(k); handled = true; }
    }

    try {
      tgt.dispatchEvent(new KeyboardEvent('keyup', Object.assign({ key: k, code, bubbles: true, cancelable: true }, mods)));
    } catch (err) {}
    if (state.mods.ctrl || state.mods.alt || state.mods.shift) {
      state.mods = { ctrl: false, shift: false, alt: false };
      paintMods();
    }
    return handled;
  }

  function paintMods() {
    ['ctrl', 'shift', 'alt'].forEach(m => {
      const b = kbd.querySelector(`[data-mod="${m}"]`);
      if (b) b.classList.toggle('is-on', !!state.mods[m]);
    });
  }

  function activeWindow() {
    const ws = Array.from(document.querySelectorAll('.win')).filter(w => !w.classList.contains('minimized'));
    if (!ws.length) return null;
    return ws.reduce((a, b) => (parseInt(b.style.zIndex || 0) >= parseInt(a.style.zIndex || 0) ? b : a), ws[0]);
  }

  function combo(kind) {
    const a = document.activeElement;
    if (kind === 'select-all') {
      if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA')) a.select();
      else { try { document.execCommand('selectAll'); } catch (e) {} }
      return;
    }
    if (kind === 'copy') {
      try {
        if (document.execCommand('copy')) toast('已复制');
        else toast('浏览器未允许复制');
      } catch (e) { toast('浏览器未允许复制'); }
      return;
    }
    if (kind === 'paste') {
      if (navigator.clipboard && navigator.clipboard.readText) {
        navigator.clipboard.readText().then(t => {
          if (t) { insertText(t); toast('已粘贴'); }
          else toast('剪贴板为空');
        }).catch(() => toast('请长按输入框使用系统粘贴'));
      } else toast('请长按输入框使用系统粘贴');
      return;
    }
    if (kind === 'undo') { try { document.execCommand('undo'); } catch (e) {} return; }
    if (kind === 'close-win') {
      const w = activeWindow();
      const btn = w && w.querySelector('.win-ctrl [data-act="close"]');
      if (btn) btn.click(); else toast('没有打开的应用窗口');
      return;
    }
    if (kind === 'start') { document.getElementById('startBtn')?.click(); return; }
  }

  function toast(msg) {
    if (window.KRS_toast) window.KRS_toast(msg);
  }

  kbd.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const mod = b.dataset.mod;
    if (mod) {
      state.mods[mod] = !state.mods[mod];
      paintMods();
      return;
    }
    if (b.dataset.combo) { combo(b.dataset.combo); return; }
    if (b.dataset.key) sendKey(b.dataset.key);
  });

  /* ---------- 开关 ---------- */
  function setPointer(on) {
    state.on = on;
    if (typeof refreshChrome === 'function') refreshChrome(); else cursor.hidden = !on;
    tools.querySelector('[data-pad="pointer"]')?.classList.toggle('is-on', on);
    if (on) { place(); }
  }
  function setKbd(on) {
    state.kbd = on;
    kbd.hidden = !on;
    tools.querySelector('[data-pad="kbd"]')?.classList.toggle('is-on', on);
    document.body.classList.toggle('kbd-on', on);
    const h = on ? kbd.offsetHeight : 0;
    document.documentElement.style.setProperty('--kbd-h', h + 'px');
    // 键盘上方可视区域变化后，让光标仍在屏内
    state.y = Math.min(state.y, innerHeight - 4);
    place();
  }

  tools.addEventListener('click', e => {
    const b = e.target.closest('[data-pad]');
    if (!b) return;
    if (b.dataset.pad === 'pointer') setPointer(!state.on);
    else if (b.dataset.pad === 'kbd') setKbd(!state.kbd);
  });

  /* 锁屏阶段保持原生触控，进入桌面后才显示光标与工具条 */
  function locked() {
    const l = document.getElementById('lockScreen');
    return !!(l && !l.classList.contains('hidden'));
  }
  function refreshChrome() {
    const lk = locked();
    cursor.hidden = !(state.on && !lk);
    tools.hidden = lk;
    if (lk) setKbd(false);
  }
  const lockEl = document.getElementById('lockScreen');
  if (lockEl && window.MutationObserver) {
    new MutationObserver(refreshChrome).observe(lockEl, { attributes: true, attributeFilter: ['class'] });
  }

  /* 触屏设备默认开指针，桌面 + 参数可强制 */
  const saved = localStorage.getItem('krs.pad.pointer');
  const initial = saved === null ? touchCapable : saved === '1';
  setPointer(initial);
  refreshChrome();
  if (initial && touchCapable && !sessionStorage.getItem('krs.pad.tip')) {
    sessionStorage.setItem('krs.pad.tip', '1');
    setTimeout(() => toast('触控板已开启：拖动移动光标，轻点左键，长按或双指点按右键'), 1400);
  }

  window.KRS_POINTER = {
    enable: () => setPointer(true),
    disable: () => setPointer(false),
    keyboard: setKbd,
    state
  };
})();
