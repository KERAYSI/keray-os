/* ============================================================
   KRS virtual pc — 落地页交互（轻量）
   ============================================================ */

(function () {
  // 继承桌面里的主题偏好，让官网与云电脑观感一致
  try {
    const p = JSON.parse(localStorage.getItem('krs.prefs.v1') || '{}');
    if (p.theme) document.documentElement.dataset.theme = p.theme;
    if (p.accent) {
      document.documentElement.style.setProperty('--krs-accent', p.accent);
      const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(p.accent);
      if (m) {
        document.documentElement.style.setProperty(
          '--krs-accent-soft',
          `rgba(${parseInt(m[1], 16)},${parseInt(m[2], 16)},${parseInt(m[3], 16)},.14)`
        );
      }
    }
  } catch (e) { /* 忽略 */ }

  // 启动按钮：加一个短暂的“开机”反馈
  document.querySelectorAll('[data-boot]').forEach(a => {
    a.addEventListener('click', () => {
      a.dataset.booted = '1';
      a.style.opacity = '.75';
      a.style.pointerEvents = 'none';
      const old = a.textContent;
      a.textContent = '正在启动…';
      setTimeout(() => {
        a.textContent = old;
        a.style.opacity = '';
        a.style.pointerEvents = '';
      }, 1200);
    });
  });

  // 导航高亮
  const links = document.querySelectorAll('.nav-links a[href^="#"]');
  const targets = [];
  links.forEach(l => {
    const t = document.querySelector(l.getAttribute('href'));
    if (t) targets.push([t, l]);
  });
  if ('IntersectionObserver' in window && targets.length) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          links.forEach(l => l.style.color = '');
          const hit = targets.find(([t]) => t === en.target);
          if (hit) hit[1].style.color = 'var(--text)';
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    targets.forEach(([t]) => io.observe(t));
  }

  // 平滑锚点
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const t = document.querySelector(id);
      if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });
})();
