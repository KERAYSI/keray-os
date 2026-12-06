/* ============================================================
   Keray OS — 内置线性图标集
   全部内联 SVG，不依赖 emoji 字体，跨平台一致
   ============================================================ */

(function () {
  const P = {
    pc: '<rect x="2.6" y="4" width="18.8" height="12.4" rx="2"/><path d="M8.6 20.2h6.8M12 16.4v3.8"/>',
    bin: '<path d="M4 7.2h16M9.4 7.2V5.4h5.2v1.8M6.4 7.2l.9 12a1.7 1.7 0 0 0 1.7 1.6h6a1.7 1.7 0 0 0 1.7-1.6l.9-12"/><path d="M10 10.6v6.4M14 10.6v6.4"/>',
    note: '<path d="M6.2 3.4h7.2l5 5V19.6a1.6 1.6 0 0 1-1.6 1.6H6.2A1.6 1.6 0 0 1 4.6 19.6V5a1.6 1.6 0 0 1 1.6-1.6z"/><path d="M13.2 3.7v5h5"/><path d="M8 13h8M8 16.4h5.4"/>',
    term: '<rect x="2.6" y="4.2" width="18.8" height="15.6" rx="2"/><path d="M6.4 9.6l3 2.4-3 2.4M11.6 15.2h5"/>',
    web: '<circle cx="12" cy="12" r="8.4"/><ellipse cx="12" cy="12" rx="3.6" ry="8.4"/><path d="M3.8 12h16.4"/>',
    set: '<circle cx="12" cy="12" r="3.1"/><path d="M12 3.4v2.4M12 18.2v2.4M3.4 12h2.4M18.2 12h2.4M5.9 5.9l1.7 1.7M16.4 16.4l1.7 1.7M18.1 5.9l-1.7 1.7M7.6 16.4l-1.7 1.7"/>',
    info: '<circle cx="12" cy="12" r="8.4"/><path d="M12 11v5.4"/><circle cx="12" cy="7.7" r=".95" fill="currentColor" stroke="none"/>',
    doc: '<path d="M6.2 3.4h7.2l5 5V19.6a1.6 1.6 0 0 1-1.6 1.6H6.2A1.6 1.6 0 0 1 4.6 19.6V5a1.6 1.6 0 0 1 1.6-1.6z"/><path d="M13.2 3.7v5h5"/><path d="M8 13.4h8M8 16.8h5.4"/>',
    file: '<path d="M6.2 3.4h7.2l5 5V19.6a1.6 1.6 0 0 1-1.6 1.6H6.2A1.6 1.6 0 0 1 4.6 19.6V5a1.6 1.6 0 0 1 1.6-1.6z"/><path d="M13.2 3.7v5h5"/>',
    folder: '<path d="M3.6 7.4a1.6 1.6 0 0 1 1.6-1.6h4l2.1 2.3h7.5a1.6 1.6 0 0 1 1.6 1.6v8.4a1.6 1.6 0 0 1-1.6 1.6H5.2A1.6 1.6 0 0 1 3.6 18.1z"/>',
    download: '<path d="M12 4.2v10.6M7.6 11l4.4 4.4 4.4-4.4M5 19.6h14"/>',
    search: '<circle cx="10.6" cy="10.6" r="6"/><path d="M15.1 15.1l4.6 4.6"/>',
    task: '<rect x="3.4" y="5" width="7" height="5.6" rx="1.2"/><rect x="13.6" y="5" width="7" height="5.6" rx="1.2"/><rect x="8.5" y="13.6" width="7" height="5.6" rx="1.2"/>',
    wifi: '<path d="M3.4 9.4a12.2 12.2 0 0 1 17.2 0M6.7 12.9a7.2 7.2 0 0 1 10.6 0M9.9 16.3a2.7 2.7 0 0 1 4.2 0"/><circle cx="12" cy="19.2" r="1" fill="currentColor" stroke="none"/>',
    volume: '<path d="M3.6 9.4h2.9l4.2-3.6v12.4l-4.2-3.6H3.6z"/><path d="M14.4 9a4.6 4.6 0 0 1 0 6M16.9 6.4a8.2 8.2 0 0 1 0 11.2"/>',
    battery: '<rect x="2.8" y="6.9" width="15.4" height="10.2" rx="2"/><path d="M20.2 10.2v3.6"/><rect x="5.4" y="9.4" width="7.6" height="5.2" rx="1" fill="currentColor" stroke="none"/>',
    user: '<circle cx="12" cy="8.1" r="3.5"/><path d="M4.8 19.6a7.4 7.4 0 0 1 14.4 0"/>',
    power: '<path d="M12 3.4v8.2"/><path d="M6.6 6.9a7.2 7.2 0 1 0 10.8 0"/>',
    refresh: '<path d="M19.2 12a7.2 7.2 0 1 1-2.1-5.1"/><path d="M19.6 4.4v4.3h-4.3"/>',
    theme: '<circle cx="12" cy="12" r="7.4"/><path d="M12 4.6v14.8a7.4 7.4 0 0 0 0-14.8z" fill="currentColor" stroke="none" opacity=".85"/>',
    wallpaper: '<rect x="3" y="4.4" width="18" height="15.2" rx="2"/><circle cx="8.4" cy="9.4" r="1.5"/><path d="M3.4 17.2l5.3-5 3.9 3.9 3.1-3 5 5"/>',
    link: '<path d="M9.4 14.6l5.2-5.2"/><path d="M8.2 16.4a4.1 4.1 0 0 1 0-5.8l2.1-2.1a4.1 4.1 0 0 1 5.8 0"/><path d="M15.8 7.6a4.1 4.1 0 0 1 0 5.8l-2.1 2.1a4.1 4.1 0 0 1-5.8 0"/>',
    home: '<path d="M3.8 11.2l8.2-7 8.2 7"/><path d="M6 9.4V19h12V9.4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    up: '<path d="M12 19.4V4.6M6 10.6l6-6 6 6"/>',
    left: '<path d="M19.4 12H4.6M10.6 6l-6 6 6 6"/>',
    external: '<path d="M14 4.4h5.6v5.6"/><path d="M19.6 4.4l-8 8"/><path d="M17 13.6v4.6a1.8 1.8 0 0 1-1.8 1.8H5.8A1.8 1.8 0 0 1 4 18.2V8.6a1.8 1.8 0 0 1 1.8-1.8h4.6"/>',
    eye: '<path d="M2.6 12s3.7-6.1 9.4-6.1 9.4 6.1 9.4 6.1-3.7 6.1-9.4 6.1-9.4-6.1-9.4-6.1z"/><circle cx="12" cy="12" r="2.6"/>',
    grid: '<rect x="3.6" y="3.6" width="7" height="7" rx="1.4"/><rect x="13.4" y="3.6" width="7" height="7" rx="1.4"/><rect x="3.6" y="13.4" width="7" height="7" rx="1.4"/><rect x="13.4" y="13.4" width="7" height="7" rx="1.4"/>',
    window: '<rect x="3.4" y="4.6" width="17.2" height="14.8" rx="2"/><path d="M3.4 8.8h17.2"/><circle cx="6.4" cy="6.7" r=".8" fill="currentColor" stroke="none"/><circle cx="9.2" cy="6.7" r=".8" fill="currentColor" stroke="none"/>',
    box: '<path d="M3.8 7.6l8.2-4 8.2 4v8.8l-8.2 4-8.2-4z"/><path d="M3.8 7.6l8.2 4 8.2-4M12 11.6v8.8"/>',
    lock: '<rect x="4.6" y="10.4" width="14.8" height="9.6" rx="2"/><path d="M7.6 10.4V7.8a4.4 4.4 0 0 1 8.8 0v2.6"/><circle cx="12" cy="15.2" r="1.4" fill="currentColor" stroke="none"/>',
    close: '<path d="M5.4 5.4l13.2 13.2M18.6 5.4l-13.2 13.2"/>',
    min: '<path d="M5.4 12h13.2"/>',
    max: '<rect x="5.6" y="5.6" width="12.8" height="12.8" rx="1.4"/>',
    restore: '<rect x="4.4" y="7.6" width="12" height="12" rx="1.4"/><path d="M8 7.6V4.4h12v12h-3.2"/>',
    moon: '<path d="M15.4 3.9a8.6 8.6 0 1 0 4.7 14.7 8.6 8.6 0 0 1-4.7-14.7z"/>',
    sheet: '<rect x="3.4" y="4.4" width="17.2" height="15.2" rx="2"/><path d="M3.4 9.4h17.2M9.6 9.4v10.2M14.8 9.4v10.2M3.4 14.2h17.2"/>',
    slide: '<rect x="2.8" y="4.4" width="18.4" height="12.2" rx="2"/><path d="M12 16.6v3.2M8.4 20.8h7.2M6.8 8.2h6.4M6.8 11.2h9.2"/>',
    calc: '<rect x="5" y="3.2" width="14" height="17.6" rx="2"/><rect x="7.6" y="5.8" width="8.8" height="3.2" rx=".8"/><path d="M8.2 12.4h.01M12 12.4h.01M15.8 12.4h.01M8.2 16h.01M12 16h.01M15.8 16h.01"/>',
    alarm: '<circle cx="12" cy="13.6" r="6.8"/><path d="M12 10.2v3.6l2.4 1.6M5.4 4.6l2.4-1.4M18.6 4.6l-2.4-1.4M12 3.2v1.8"/>',
    cal: '<rect x="3.4" y="5.4" width="17.2" height="15.2" rx="2"/><path d="M3.4 10h17.2M8.4 3.2v3.4M15.6 3.2v3.4M7.4 13.4h.01M12 13.4h.01M16.6 13.4h.01M7.4 16.4h.01M12 16.4h.01"/>',
    sticky: '<path d="M4.4 5.4a1.8 1.8 0 0 1 1.8-1.8h11.6a1.8 1.8 0 0 1 1.8 1.8v8.2l-5.2 5.2H6.2a1.8 1.8 0 0 1-1.8-1.8z"/><path d="M19.4 13.6h-4.2a1 1 0 0 0-1 1v4.2M7.6 8.4h8.8M7.6 11.8h5"/>',
    image: '<rect x="3" y="4.4" width="18" height="15.2" rx="2"/><circle cx="8.4" cy="9.4" r="1.6"/><path d="M3.4 17l5.4-5 3.9 3.9 3.1-3 5 5"/>',
    film: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7.2 5v14M16.8 5v14M3 9.4h4.2M3 14.6h4.2M16.8 9.4H21M16.8 14.6H21"/>',
    save: '<path d="M5.4 3.6h9.6l4.4 4.4v11.4a1.6 1.6 0 0 1-1.6 1.6H5.4A1.6 1.6 0 0 1 3.8 19.6V5.2a1.6 1.6 0 0 1 1.6-1.6z"/><path d="M8.2 3.6v5h6.4M8 13.4h8v5.4H8z"/>'
  };

  function icon(name, size, cls) {
    size = size || 18;
    const d = P[name] || P.file;
    return `<svg class="krs-i${cls ? ' ' + cls : ''}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"
      aria-hidden="true" focusable="false">${d}</svg>`;
  }

  window.KRS_icon = icon;

  function hydrate(root) {
    (root || document).querySelectorAll('[data-icon]').forEach(n => {
      if (n.dataset.iconDone === '1') return;
      const size = parseInt(n.dataset.iconSize || '18', 10);
      n.innerHTML = icon(n.dataset.icon, size);
      n.dataset.iconDone = '1';
    });
  }
  window.KRS_hydrateIcons = hydrate;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => hydrate());
  } else {
    hydrate();
  }
})();
