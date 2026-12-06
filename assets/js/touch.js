/* ============================================================
   Keray OS — 触屏层
   不做鼠标模拟：手指直接点、拖、长按即为原生手势
   只补一块「自带键盘」，横屏时不遮挡内容
   ============================================================ */
(function () {
  'use strict';

  const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

  let editable = null;
  let caret = null;
  let shift = false;
  let caps = false;

  document.addEventListener('focusin', function (e) {
    const t = e.target;
    if (!t) return;
    if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable) {
      editable = t;
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') {
        try { caret = t.selectionStart == null ? t.value.length : t.selectionStart; } catch (e) { caret = null; }
      } else { caret = null; }
      if (kbOn) showKb(true);
    }
  });

  /* ---------- 浮动按钮 ---------- */
  function buildLauncher() {
    if (document.getElementById('kerayKbBtn')) return;
    const btn = document.createElement('button');
    btn.id = 'kerayKbBtn';
    btn.type = 'button';
    btn.setAttribute('aria-label', '打开键盘');
    btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="2.4" y="6" width="19.2" height="12" rx="2"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M6 12.8h.01M9.5 12.8h.01M13 12.8h.01M16.5 12.8h.01M7.5 15.6h9"/></svg>';
    btn.style.cssText = 'position:fixed;left:12px;bottom:64px;z-index:9998;width:44px;height:44px;border-radius:50%;' +
      'border:1px solid rgba(255,255,255,.2);background:rgba(20,26,38,.72);backdrop-filter:blur(10px);color:#dbe6fb;' +
      'display:flex;align-items:center;justify-content:center;box-shadow:0 8px 22px rgba(0,0,0,.4);font-size:13px';
    btn.addEventListener('click', function () { toggleKb(); });
    document.body.appendChild(btn);
  }

  /* ---------- 键盘 ---------- */
  let kbEl = null, kbOn = false;

  const ROWS = [
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '⌫'],
    ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', '↵'],
    ['⇧', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '⇧'],
    ['空格', '←', '→', '全选', '清空']
  ];

  function buildKb() {
    if (kbEl) return kbEl;
    kbEl = document.createElement('div');
    kbEl.id = 'kerayKb';
    kbEl.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:9999;background:rgba(14,18,27,.97);' +
      'border-top:1px solid rgba(255,255,255,.12);padding:6px 6px calc(6px + env(safe-area-inset-bottom,0px));' +
      'display:none;flex-direction:column;gap:4px;box-shadow:0 -12px 40px rgba(0,0,0,.5)';
    kbEl.innerHTML = ROWS.map(function (row) {
      return '<div style="display:flex;gap:4px">' + row.map(function (k) {
        const wide = k === '空格' ? 'flex:3' : (k === '⌫' || k === '↵' || k === '⇧' ? 'flex:0 0 46px' : 'flex:1');
        return '<button type="button" data-k="' + k + '" style="' + wide + ';min-width:0;height:38px;border:0;border-radius:7px;' +
          'background:rgba(255,255,255,.09);color:#e7eefb;font-size:13.5px;' + (k === '空格' ? 'font-size:12px;' : '') + '">' +
          (k === '空格' ? '空格' : k) + '</button>';
      }).join('') + '</div>';
    }).join('') + '<div style="display:flex;gap:4px;margin-top:2px">' +
      '<button type="button" data-k="收起" style="flex:1;height:34px;border:0;border-radius:7px;background:rgba(47,107,255,.55);color:#fff;font-size:12.5px">收起键盘</button>' +
      '<button type="button" data-k="完成" style="flex:1;height:34px;border:0;border-radius:7px;background:#2f6bff;color:#fff;font-size:12.5px">完成</button></div>';

    kbEl.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      const b = e.target.closest('button[data-k]');
      if (!b) return;
      press(b.dataset.k);
    });
    document.body.appendChild(kbEl);
    return kbEl;
  }

  function showKb(on) {
    buildKb();
    kbOn = on;
    kbEl.style.display = on ? 'flex' : 'none';
    document.body.classList.toggle('keray-kb-on', on);
    if (on) {
      try { if (editable && editable.blur) { /* 保持焦点，不调起系统键盘 */ } } catch (e) { }
    }
  }
  function toggleKb() { showKb(!kbOn); }

  function target() {
    if (editable && document.contains(editable)) return editable;
    const a = document.activeElement;
    if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.isContentEditable)) { editable = a; return a; }
    return null;
  }

  function insert(text) {
    const t = target();
    if (!t) return;
    if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') {
      let start, end;
      if (document.activeElement === t && t.selectionStart != null) {
        start = t.selectionStart; end = t.selectionEnd == null ? start : t.selectionEnd;
      } else {
        start = end = (caret != null ? caret : t.value.length);
      }
      if (start > t.value.length) start = end = t.value.length;
      t.value = t.value.slice(0, start) + text + t.value.slice(end);
      const pos = start + text.length;
      caret = pos;
      try { t.setSelectionRange(pos, pos); } catch (e) { }
      t.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    // contenteditable
    t.focus();
    try {
      const ok = document.execCommand('insertText', false, text);
      if (!ok) throw new Error('no execCommand');
    } catch (e) {
      const sel = window.getSelection();
      if (sel && sel.rangeCount) {
        const r = sel.getRangeAt(0);
        r.deleteContents();
        r.insertNode(document.createTextNode(text));
        r.collapse(false);
      }
      t.dispatchEvent(new InputEvent('input', { bubbles: true }));
    }
  }

  function backspace() {
    const t = target();
    if (!t) return;
    if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') {
      let start, end;
      if (document.activeElement === t && t.selectionStart != null) {
        start = t.selectionStart; end = t.selectionEnd == null ? start : t.selectionEnd;
      } else {
        start = end = (caret != null ? caret : t.value.length);
      }
      if (start > t.value.length) start = end = t.value.length;
      if (start === end && start > 0) {
        t.value = t.value.slice(0, start - 1) + t.value.slice(start);
        caret = start - 1;
        try { t.setSelectionRange(start - 1, start - 1); } catch (e) { }
      } else {
        t.value = t.value.slice(0, start) + t.value.slice(end);
        caret = start;
        try { t.setSelectionRange(start, start); } catch (e) { }
      }
      t.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    t.focus();
    try { document.execCommand('delete', false, null); }
    catch (e) { }
    t.dispatchEvent(new InputEvent('input', { bubbles: true }));
  }

  function press(k) {
    const t = target();
    if (!t) { if (k !== '收起') { window.KRS_toast && window.KRS_toast('先点一个输入框'); } }
    switch (k) {
      case '⇧': shift = !shift; return;
      case '⌫': backspace(); return;
      case '↵':
      case '完成':
        if (t) {
          if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') t.blur();
          else t.blur();
          t.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        }
        showKb(false);
        return;
      case '收起': showKb(false); return;
      case '空格': insert(' '); return;
      case '←': case '→': {
        const cur = target();
        if (cur && (cur.tagName === 'INPUT' || cur.tagName === 'TEXTAREA')) {
          const pos = (document.activeElement === cur && cur.selectionStart != null) ? cur.selectionStart : (caret != null ? caret : cur.value.length);
          const next = k === '←' ? Math.max(0, pos - 1) : Math.min(cur.value.length, pos + 1);
          caret = next;
          try { cur.setSelectionRange(next, next); } catch (e) { }
        }
        return;
      }
      case '全选': {
        const cur = target();
        if (cur && (cur.tagName === 'INPUT' || cur.tagName === 'TEXTAREA')) {
          caret = cur.value.length;
          try { cur.setSelectionRange(0, cur.value.length); } catch (e) { }
        } else {
          try { document.execCommand('selectAll'); } catch (e) { }
        }
        return;
      }
      case '清空': {
        const cur = target();
        if (!cur) return;
        if (cur.tagName === 'INPUT' || cur.tagName === 'TEXTAREA') { cur.value = ''; cur.dispatchEvent(new Event('input', { bubbles: true })); }
        else { cur.innerHTML = ''; cur.dispatchEvent(new InputEvent('input', { bubbles: true })); }
        return;
      }
      default:
        insert(k.length === 1 && /[a-z]/.test(k) && (shift || caps) ? k.toUpperCase() : k);
    }
  }

  /* ---------- 启动 ---------- */
  function boot() {
    if (!isTouch) return;
    buildLauncher();
    buildKb();

    // 竖屏提示（轻，可关闭）
    if (window.innerWidth < window.innerHeight && window.innerWidth <= 560) {
      const tip = document.createElement('div');
      tip.style.cssText = 'position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:9997;' +
        'background:rgba(20,26,38,.9);color:#cfdcf2;border:1px solid rgba(255,255,255,.14);border-radius:999px;' +
        'padding:7px 13px;font-size:12px;box-shadow:0 8px 22px rgba(0,0,0,.4)';
      tip.textContent = '↻ 横屏使用体验更好 · 点击关闭';
      tip.addEventListener('click', function () { tip.remove(); });
      document.body.appendChild(tip);
      setTimeout(function () { if (tip.parentNode) tip.remove(); }, 5200);
    }

    // 兜底：任何输入框聚焦都记录为可输入目标
    document.addEventListener('pointerdown', function (e) {
      const t = e.target.closest && e.target.closest('input,textarea,[contenteditable]');
      if (t) {
        editable = t;
        if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') {
          setTimeout(function () { try { if (document.activeElement === t && t.selectionStart != null) caret = t.selectionStart; } catch (e) { } }, 0);
        }
      }
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.KerayTouch = { keyboard: toggleKb, insert: insert, isTouch: isTouch };
})();
