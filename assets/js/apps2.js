/* ============================================================
   Keray OS — 系统小应用：计算器 / 闹钟 / 日历 / 便签
   ============================================================ */
(function () {
  'use strict';
  const toast = (m) => (window.KRS_toast ? window.KRS_toast(m) : null);
  const SCOPE = window.KRS_SCOPE || 'guest';
  const KEY = (k) => 'keray.' + k + '.v1::' + SCOPE;
  const store = {
    get: function (k, d) { try { const v = localStorage.getItem(KEY(k)); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(KEY(k), JSON.stringify(v)); } catch (e) { } }
  };

  const CSS = `
.ka { height:100%; width:100%; flex:1 1 auto; min-width:0; display:flex; flex-direction:column; color:#e9eefb; background:#10141d; font-size:13px; }
.ka-pad { padding:12px; }
.ka-h { display:flex; align-items:center; gap:8px; padding:10px 12px; border-bottom:1px solid rgba(255,255,255,.08); }
.ka-h b { font-size:14px; }
.ka-h .sp { flex:1 }
.ka-btn { border:1px solid rgba(255,255,255,.14); background:rgba(255,255,255,.07); color:#dfe7f7; border-radius:9px; padding:8px 12px; font-size:12.5px; cursor:pointer; }
.ka-btn:active { background:rgba(255,255,255,.16); }
.ka-btn.pri { background:#2f6bff; border-color:#2f6bff; color:#fff; }
.ka-input { background:rgba(255,255,255,.06); border:1px solid rgba(255,255,255,.12); color:#fff; border-radius:9px; padding:9px 10px; font-size:13px; width:100%; }
.ka-empty { color:#7f8fae; text-align:center; padding:24px 12px; }
/* 计算器 */
.kc { height:100%; width:100%; flex:1 1 auto; min-width:0; display:flex; flex-direction:column; background:linear-gradient(180deg,#141926,#0d1119); }
.kc-disp { padding:16px 18px 10px; text-align:right; }
.kc-expr { min-height:20px; color:#8fa0c0; font-size:13px; font-family:ui-monospace,Menlo,monospace; word-break:break-all; }
.kc-num { font-size:34px; font-weight:600; letter-spacing:.3px; word-break:break-all; line-height:1.15; }
.kc-keys { flex:1; display:grid; grid-template-columns:repeat(5,1fr); gap:6px; padding:10px; min-height:0; }
.kc-key { border:0; border-radius:11px; background:rgba(255,255,255,.08); color:#eef3ff; font-size:17px; cursor:pointer; min-height:44px; }
.kc-key:active { background:rgba(255,255,255,.2); }
.kc-key.op { background:rgba(47,107,255,.18); color:#bcd2ff; }
.kc-key.eq { background:#2f6bff; color:#fff; grid-row:span 2; }
.kc-key.fn { background:rgba(255,255,255,.045); color:#93a4c6; font-size:13px; }
.kc-key.wide { grid-column:span 2; }
.kc-hist { max-height:120px; overflow:auto; padding:0 18px 10px; color:#7d8eae; font-size:12px; }
.kc-hist div { padding:3px 0; border-bottom:1px dashed rgba(255,255,255,.06); }
/* 闹钟 */
.kw-list { flex:1; overflow:auto; padding:8px 12px; }
.kw-item { display:flex; align-items:center; gap:10px; padding:12px; border-radius:12px; background:rgba(255,255,255,.05); margin-bottom:8px; }
.kw-item .t { font-size:24px; font-weight:600; letter-spacing:.5px; }
.kw-item .l { color:#8fa0c0; font-size:12px; }
.kw-item .sp { flex:1 }
.kw-sw { width:44px; height:26px; border-radius:20px; background:#333d52; position:relative; border:0; cursor:pointer; }
.kw-sw:after { content:''; position:absolute; top:3px; left:3px; width:20px; height:20px; border-radius:50%; background:#fff; transition:.18s; }
.kw-sw.on { background:#2f6bff; }
.kw-sw.on:after { left:21px; }
.kw-add { display:flex; gap:6px; padding:8px 12px; border-top:1px solid rgba(255,255,255,.08); flex-wrap:wrap; }
.kw-add input[type=time] { background:rgba(255,255,255,.07); border:1px solid rgba(255,255,255,.14); border-radius:9px; color:#fff; padding:8px 10px; font-size:14px; }
/* 日历 */
.kd { flex:1; display:flex; min-height:0; }
.kd-left { flex:1; min-width:0; display:flex; flex-direction:column; }
.kd-head { display:flex; align-items:center; gap:8px; padding:8px 10px; }
.kd-month { font-size:15px; font-weight:600; flex:1; }
.kd-week { display:grid; grid-template-columns:repeat(7,1fr); color:#8fa0c0; font-size:11.5px; padding:0 6px; }
.kd-grid { flex:1; display:grid; grid-template-columns:repeat(7,1fr); grid-auto-rows:1fr; gap:3px; padding:6px; overflow:auto; }
.kd-cell { border-radius:8px; background:rgba(255,255,255,.045); padding:5px 6px; position:relative; min-height:44px; cursor:pointer; overflow:hidden; }
.kd-cell.out { opacity:.32 }
.kd-cell.today { box-shadow:inset 0 0 0 1.5px #2f6bff; }
.kd-cell.sel { background:rgba(47,107,255,.22); }
.kd-cell.sel .d { color:#f2f6ff; font-weight:600; }
.kd-cell .d { font-size:12px; color:#cfd9ee; }
.kd-cell .f { font-size:10px; color:#ffb96b; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-top:2px; }
.kd-cell .dot { position:absolute; right:5px; top:5px; width:6px; height:6px; border-radius:50%; background:#2f6bff; }
.kd-side { width:270px; flex:0 0 270px; border-left:1px solid rgba(255,255,255,.08); display:flex; flex-direction:column; }
.kd-tasks { flex:1; overflow:auto; padding:8px 10px; }
.kd-task { display:flex; gap:8px; align-items:flex-start; padding:9px; border-radius:9px; background:rgba(255,255,255,.05); margin-bottom:7px; }
.kd-task input { margin-top:2px; }
.kd-task .tt { flex:1; font-size:12.5px; line-height:1.45; }
.kd-task.done .tt { text-decoration:line-through; color:#7d8eae; }
.kd-task small { display:block; color:#8fa0c0; font-size:11px; }
@media (max-width:720px){ .kd-side{ width:180px; flex-basis:180px } .kc-num{font-size:28px} }
/* 便签 */
.kn { flex:1; overflow:auto; padding:12px; display:grid; grid-template-columns:repeat(auto-fill,minmax(160px,1fr)); gap:10px; align-content:start; }
.kn-note { border-radius:12px; padding:10px; min-height:130px; display:flex; flex-direction:column; box-shadow:0 6px 18px rgba(0,0,0,.25); }
.kn-note textarea { flex:1; border:0; background:transparent; resize:none; font:inherit; color:#22262e; outline:0; line-height:1.5; }
.kn-note .bar { display:flex; align-items:center; gap:4px; }
.kn-note .bar .sp { flex:1 }
.kn-dot { width:16px; height:16px; border-radius:50%; border:0; cursor:pointer; }
.kn-del { border:0; background:transparent; color:#5b6478; font-size:14px; cursor:pointer; }
`;

  /* ================= 计算器 ================= */
  function Calc() {
    return {
      title: '计算器', icon: 'calc', w: 380, h: 560,
      mount: function (body) {
        body.innerHTML = '<style>' + CSS + '</style><div class="kc">' +
          '<div class="kc-disp"><div class="kc-expr" id="expr"></div><div class="kc-num" id="num">0</div></div>' +
          '<div class="kc-hist" id="hist"></div>' +
          '<div class="kc-keys" id="keys"></div></div>';
        const exprEl = body.querySelector('#expr'), numEl = body.querySelector('#num'), histEl = body.querySelector('#hist'), keysEl = body.querySelector('#keys');
        let input = '';
        let hist = store.get('calc.hist', []);

        const KEYS = [
          ['fn', 'C'], ['fn', '⌫'], ['fn', '%'], ['op', '÷'], ['fn', 'AC'],
          ['num', '7'], ['num', '8'], ['num', '9'], ['op', '×'], ['fn', '√'],
          ['num', '4'], ['num', '5'], ['num', '6'], ['op', '−'], ['fn', 'x²'],
          ['num', '1'], ['num', '2'], ['num', '3'], ['op', '＋'], ['fn', 'π'],
          ['fn', '±'], ['num', '0'], ['num', '.'], ['eq', '=']
        ];

        keysEl.innerHTML = KEYS.map(function (k) {
          const cls = k[0] === 'eq' ? 'kc-key eq' : (k[0] === 'op' ? 'kc-key op' : (k[0] === 'fn' ? 'kc-key fn' : 'kc-key'));
          return '<button class="' + cls + '" data-v="' + k[1] + '">' + k[1] + '</button>';
        }).join('');

        function paint() { exprEl.textContent = input || ' '; numEl.textContent = preview(input); }

        function preview(s) {
          if (!s) return '0';
          try {
            const v = evaluate(s);
            return format(v);
          } catch (e) { return '…'; }
        }
        function format(n) {
          if (typeof n !== 'number' || !isFinite(n)) return '错误';
          const r = Math.round(n * 1e10) / 1e10;
          return String(r);
        }

        function evaluate(src) {
          let s = String(src).replace(/÷/g, '/').replace(/×/g, '*').replace(/−/g, '-').replace(/＋/g, '+')
            .replace(/π/g, Math.PI).replace(/%/g, '/100').replace(/\^/g, '**');
          // 记号化
          const toks = s.match(/(\d+\.?\d*|\.\d+|\*\*|[+\-*/()]|sqrt)/g);
          if (!toks) throw new Error('bad');
          let i = 0;
          function parseE() { return parseT(); }
          function parseT() {
            let v = parseF();
            while (i < toks.length && (toks[i] === '*' || toks[i] === '/' || toks[i] === '**')) {
              const op = toks[i++];
              const r = parseF();
              v = op === '*' ? v * r : op === '/' ? v / r : Math.pow(v, r);
            }
            return v;
          }
          function parseF() {
            let v = parseU();
            while (i < toks.length && (toks[i] === '+' || toks[i] === '-')) {
              const op = toks[i++];
              const r = parseU();
              v = op === '+' ? v + r : v - r;
            }
            return v;
          }
          function parseU() {
            if (toks[i] === '-') { i++; return -parseU(); }
            if (toks[i] === '+') { i++; return parseU(); }
            if (toks[i] === 'sqrt') { i++; return Math.sqrt(parseU()); }
            if (toks[i] === '(') { i++; const v = parseE(); if (toks[i] === ')') i++; return v; }
            const t = toks[i++];
            const n = Number(t);
            if (isNaN(n)) throw new Error('bad');
            return n;
          }
          const v = parseE();
          if (i < toks.length) throw new Error('trailing');
          return v;
        }

        keysEl.addEventListener('click', function (e) {
          const b = e.target.closest('button[data-v]');
          if (!b) return;
          const v = b.dataset.v;
          if (v === 'AC' || v === 'C') { input = ''; paint(); return; }
          if (v === '⌫') { input = input.slice(0, -1); paint(); return; }
          if (v === '=') {
            try {
              const r = evaluate(input);
              const line = input + ' = ' + format(r);
              hist.unshift(line); hist = hist.slice(0, 20); store.set('calc.hist', hist);
              histEl.innerHTML = hist.map(function (h) { return '<div>' + esc(h) + '</div>'; }).join('');
              input = format(r);
            } catch (err) { numEl.textContent = '表达式有误'; return; }
            paint(); return;
          }
          if (v === '±') { input = input.startsWith('-') ? input.slice(1) : '-' + input; paint(); return; }
          if (v === 'x²') { input += '**2'; paint(); return; }
          input += v; paint();
        });

        function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
        histEl.innerHTML = hist.map(function (h) { return '<div>' + esc(h) + '</div>'; }).join('');
        paint();
      }
    };
  }

  /* ================= 闹钟 ================= */
  const TONES = {};
  function beep(times) {
    try {
      const ctx = window.__kerayAudio || (window.__kerayAudio = new (window.AudioContext || window.webkitAudioContext)());
      let n = 0;
      const iv = setInterval(function () {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = 880;
        g.gain.value = 0.22;
        o.connect(g); g.connect(ctx.destination);
        o.start();
        setTimeout(function () { o.stop(); }, 0.32);
        if (++n >= (times || 3)) clearInterval(iv);
      }, 620);
    } catch (e) { }
  }

  function Alarm() {
    return {
      title: '闹钟', icon: 'alarm', w: 420, h: 520,
      mount: function (body) {
        body.innerHTML = '<style>' + CSS + '</style><div class="ka">' +
          '<div class="ka-h"><b>闹钟</b><span class="sp"></span><span style="color:#8fa0c0;font-size:11.5px" id="now"></span></div>' +
          '<div class="kw-list" id="list"></div>' +
          '<div class="kw-add"><input type="time" id="t" value="07:00"><input class="ka-input" id="label" placeholder="标签（可选）" style="flex:1;min-width:110px"><button class="ka-btn pri" id="add">＋ 添加</button></div></div>';

        const listEl = body.querySelector('#list');
        let alarms = store.get('alarms', [{ id: 1, time: '07:30', label: '起床', on: false, fired: '' }]);

        function render() {
          listEl.innerHTML = alarms.length ? alarms.map(function (a) {
            return '<div class="kw-item"><div><div class="t">' + a.time + '</div><div class="l">' + esc(a.label || '闹钟') + '</div></div>' +
              '<span class="sp"></span><button class="kw-sw' + (a.on ? ' on' : '') + '" data-id="' + a.id + '"></button>' +
              '<button class="ka-btn" data-del="' + a.id + '" style="padding:6px 9px">删</button></div>';
          }).join('') : '<div class="ka-empty">还没有闹钟，添加一个吧。</div>';
          store.set('alarms', alarms);
        }
        render();

        listEl.addEventListener('click', function (e) {
          const sw = e.target.closest('[data-id]');
          if (sw) {
            const a = alarms.find(function (x) { return x.id == sw.dataset.id; });
            if (a) { a.on = !a.on; a.fired = ''; render(); }
            return;
          }
          const del = e.target.closest('[data-del]');
          if (del) { alarms = alarms.filter(function (x) { return x.id != del.dataset.del; }); render(); }
        });

        body.querySelector('#add').addEventListener('click', function () {
          const t = body.querySelector('#t').value;
          const label = body.querySelector('#label').value.trim();
          if (!t) return toast('请选择时间');
          alarms.push({ id: Date.now(), time: t, label: label, on: true, fired: '' });
          body.querySelector('#label').value = '';
          render();
          toast('闹钟已添加：' + t);
        });

        function tick() {
          const d = new Date();
          const hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
          const nowEl = body.querySelector('#now');
          if (nowEl) nowEl.textContent = hm + ' · ' + d.toLocaleDateString('zh-CN');
          const key = d.toDateString() + ' ' + hm;
          alarms.forEach(function (a) {
            if (!a.on || a.time !== hm || a.fired === key) return;
            a.fired = key;
            beep(6);
            toast('⏰ 闹钟：' + (a.label || a.time));
            try {
              if (window.Notification && Notification.permission === 'granted') new Notification('Keray 闹钟', { body: a.label || a.time });
            } catch (e) { }
            store.set('alarms', alarms);
          });
        }
        tick();
        const iv = setInterval(tick, 1000);
        body.closest('.win') && body.closest('.win').addEventListener('remove', function () { clearInterval(iv); });

        function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
      }
    };
  }

  /* ================= 日历 ================= */
  const FESTIVALS_FIXED = {
    '01-01': '元旦', '02-14': '情人节', '03-08': '妇女节', '03-12': '植树节',
    '04-01': '愚人节', '05-01': '劳动节', '05-04': '青年节', '06-01': '儿童节',
    '07-01': '建党节', '08-01': '建军节', '09-10': '教师节', '10-01': '国庆节',
    '12-24': '平安夜', '12-25': '圣诞节'
  };
  // 农历节日（公历对应，2026–2032）
  const LUNAR = {
    2026: { '02-17': '春节', '03-03': '元宵节', '04-05': '清明节', '06-19': '端午节', '09-25': '中秋节', '10-18': '重阳节', '02-16': '除夕' },
    2027: { '02-06': '春节', '02-20': '元宵节', '04-05': '清明节', '06-09': '端午节', '09-15': '中秋节', '10-08': '重阳节', '02-05': '除夕' },
    2028: { '01-26': '春节', '02-09': '元宵节', '04-04': '清明节', '05-28': '端午节', '10-03': '中秋节', '10-26': '重阳节', '01-25': '除夕' },
    2029: { '02-13': '春节', '02-27': '元宵节', '04-05': '清明节', '06-16': '端午节', '09-22': '中秋节', '10-15': '重阳节', '02-12': '除夕' },
    2030: { '02-03': '春节', '02-17': '元宵节', '04-05': '清明节', '06-05': '端午节', '09-12': '中秋节', '10-05': '重阳节', '02-02': '除夕' },
    2031: { '01-23': '春节', '02-06': '元宵节', '04-05': '清明节', '06-25': '端午节', '10-01': '中秋节', '10-24': '重阳节', '01-22': '除夕' },
    2032: { '02-11': '春节', '02-25': '元宵节', '04-04': '清明节', '06-13': '端午节', '09-19': '中秋节', '10-12': '重阳节', '02-10': '除夕' }
  };

  function festivalOf(d) {
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const key = mm + '-' + dd;
    const y = LUNAR[d.getFullYear()];
    if (y && y[key]) return y[key];
    return FESTIVALS_FIXED[key] || '';
  }

  function Calendar() {
    return {
      title: '日历', icon: 'cal', w: 900, h: 620,
      mount: function (body) {
        body.innerHTML = '<style>' + CSS + '</style><div class="ka"><div class="kd">' +
          '<div class="kd-left"><div class="kd-head"><button class="ka-btn" id="prev">‹</button><div class="kd-month" id="month"></div>' +
          '<button class="ka-btn" id="today">今天</button><button class="ka-btn" id="next">›</button></div>' +
          '<div class="kd-week">' + ['日', '一', '二', '三', '四', '五', '六'].map(function (w) { return '<span style="text-align:center">' + w + '</span>'; }).join('') + '</div>' +
          '<div class="kd-grid" id="grid"></div></div>' +
          '<div class="kd-side"><div class="ka-h" style="padding:8px 10px"><b id="sideTitle">当日任务</b><span class="sp"></span><button class="ka-btn" id="addTask" style="padding:5px 9px">＋</button></div>' +
          '<div class="kd-tasks" id="tasks"></div></div></div></div>';

        const gridEl = body.querySelector('#grid');
        const monthEl = body.querySelector('#month');
        const tasksEl = body.querySelector('#tasks');
        const sideTitle = body.querySelector('#sideTitle');
        let view = new Date();
        view.setDate(1);
        let selected = new Date();
        let tasks = store.get('tasks', []);
        const selKey = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

        function render() {
          monthEl.textContent = view.getFullYear() + ' 年 ' + (view.getMonth() + 1) + ' 月';
          const first = new Date(view.getFullYear(), view.getMonth(), 1);
          const start = new Date(first);
          start.setDate(1 - first.getDay());
          const today = new Date();
          let h = '';
          for (let i = 0; i < 42; i++) {
            const d = new Date(start);
            d.setDate(start.getDate() + i);
            const inMonth = d.getMonth() === view.getMonth();
            const fest = festivalOf(d);
            const key = selKey(d);
            const dayTasks = tasks.filter(function (t) { return t.date === key; });
            h += '<div class="kd-cell' + (inMonth ? '' : ' out') + (selKey(d) === selKey(today) ? ' today' : '') + (key === selKey(selected) ? ' sel' : '') + '" data-d="' + key + '">' +
              '<div class="d">' + d.getDate() + (fest ? ' <span style="color:#ffb96b;font-size:10px">' + fest + '</span>' : '') + '</div>' +
              (dayTasks.length ? '<div class="f">' + dayTasks.length + ' 项任务</div>' : '') +
              (dayTasks.length ? '<span class="dot"></span>' : '') + '</div>';
          }
          gridEl.innerHTML = h;
          sideTitle.textContent = selKey(selected).slice(5) + ' 任务';
          renderTasks();
          store.set('tasks', tasks);
        }

        function renderTasks() {
          const key = selKey(selected);
          const list = tasks.filter(function (t) { return t.date === key; }).sort(function (a, b) { return (a.time || '').localeCompare(b.time || ''); });
          const y = LUNAR[selected.getFullYear()];
          const mmdd = String(selected.getMonth() + 1).padStart(2, '0') + '-' + String(selected.getDate()).padStart(2, '0');
          const fest = festivalOf(selected);
          tasksEl.innerHTML =
            (fest ? '<div style="padding:6px 8px;color:#ffb96b;font-size:12px">🎉 ' + fest + (y && y[mmdd] ? '（农历）' : '') + '</div>' : '') +
            (list.length ? list.map(function (t) {
              return '<div class="kd-task' + (t.done ? ' done' : '') + '"><input type="checkbox" data-t="' + t.id + '"' + (t.done ? ' checked' : '') + '>' +
                '<div class="tt">' + esc(t.title) + '<small>' + (t.time || '全天') + (t.remind ? ' · 提醒' : '') + '</small></div>' +
                '<button class="kn-del" data-x="' + t.id + '">✕</button></div>';
            }).join('') : '<div class="ka-empty">这一天还没有任务。</div>');
        }

        gridEl.addEventListener('click', function (e) {
          const c = e.target.closest('.kd-cell');
          if (!c) return;
          selected = new Date(c.dataset.d + 'T00:00:00');
          render();
        });

        tasksEl.addEventListener('click', function (e) {
          const cb = e.target.closest('input[data-t]');
          if (cb) {
            const t = tasks.find(function (x) { return x.id == cb.dataset.t; });
            if (t) { t.done = cb.checked; render(); }
            return;
          }
          const x = e.target.closest('[data-x]');
          if (x) { tasks = tasks.filter(function (t) { return t.id != x.dataset.x; }); render(); }
        });

        body.querySelector('#addTask').addEventListener('click', function () {
          const title = prompt('任务内容', '');
          if (!title) return;
          const time = prompt('时间（如 09:30，留空为全天）', '09:00') || '';
          tasks.push({ id: Date.now(), date: selKey(selected), title: title.trim(), time: time.trim(), remind: true, done: false });
          render();
          toast('已添加任务');
        });

        body.querySelector('#prev').onclick = function () { view.setMonth(view.getMonth() - 1); render(); };
        body.querySelector('#next').onclick = function () { view.setMonth(view.getMonth() + 1); render(); };
        body.querySelector('#today').onclick = function () {
          const d = new Date(); view = new Date(d.getFullYear(), d.getMonth(), 1); selected = d; render();
        };

        /* 每分钟检查提醒 */
        const iv = setInterval(function () {
          const d = new Date();
          const key = selKey(d);
          const hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
          tasks.forEach(function (t) {
            if (!t.remind || t.done || t.date !== key || t.time !== hm || t.notified === key + hm) return;
            t.notified = key + hm;
            beep(4);
            toast('📅 任务提醒：' + t.title);
            store.set('tasks', tasks);
          });
        }, 60000);

        render();

        function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
      }
    };
  }

  /* ================= 便签 ================= */
  function Sticky() {
    return {
      title: '便签', icon: 'sticky', w: 640, h: 480,
      mount: function (body) {
        const COLORS = ['#fff3a3', '#ffd6d6', '#cfe9ff', '#d8f5d0', '#efe0ff'];
        body.innerHTML = '<style>' + CSS + '</style><div class="ka"><div class="ka-h"><b>便签</b><span class="sp"></span>' +
          '<button class="ka-btn pri" id="add">＋ 新便签</button></div><div class="kn" id="grid"></div></div>';
        const grid = body.querySelector('#grid');
        let notes = store.get('notes', [
          { id: 1, text: '这是你的第一张便签。\n点击即可编辑，内容自动保存。', color: COLORS[0] }
        ]);

        function render() {
          grid.innerHTML = notes.map(function (n) {
            return '<div class="kn-note" style="background:' + n.color + '">' +
              '<div class="bar"><input class="kn-dot" type="color" data-c="' + n.id + '" value="' + n.color + '" style="width:16px;height:16px;border:0;background:transparent;cursor:pointer">' +
              '<span class="sp"></span><button class="kn-del" data-x="' + n.id + '">✕</button></div>' +
              '<textarea data-t="' + n.id + '" placeholder="写点什么…">' + esc(n.text) + '</textarea></div>';
          }).join('');
          store.set('notes', notes);
        }

        grid.addEventListener('input', function (e) {
          const ta = e.target.closest('textarea[data-t]');
          if (ta) {
            const n = notes.find(function (x) { return x.id == ta.dataset.t; });
            if (n) { n.text = ta.value; store.set('notes', notes); }
          }
        });
        grid.addEventListener('click', function (e) {
          const x = e.target.closest('[data-x]');
          if (x) { notes = notes.filter(function (n) { return n.id != x.dataset.x; }); render(); }
        });
        grid.addEventListener('change', function (e) {
          const c = e.target.closest('input[data-c]');
          if (c) {
            const n = notes.find(function (x) { return x.id == c.dataset.c; });
            if (n) { n.color = c.value; render(); }
          }
        });

        body.querySelector('#add').addEventListener('click', function () {
          notes.unshift({ id: Date.now(), text: '', color: COLORS[notes.length % COLORS.length] });
          render();
        });

        render();
        function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
      }
    };
  }

  window.KRS_APPS = window.KRS_APPS || {};
  Object.assign(window.KRS_APPS, { calc: Calc, alarm: Alarm, calendar: Calendar, sticky: Sticky });
  window.KerayBeep = beep;
})();
