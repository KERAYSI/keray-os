/* ============================================================
   Keray OS — 写作工作台（文档 / 表格 / 演示）
   触屏优先：大按钮、工具条可横向滑动、块级直接编辑
   ============================================================ */
(function () {
  'use strict';

  const DOC_DIR = 'C:/Users/Keray/Documents';
  const FS = () => window.KRS_FS;
  const toast = (m) => (window.KRS_toast ? window.KRS_toast(m) : null);

  const CSS = `
.ko { display:flex; flex-direction:column; height:100%; width:100%; flex:1 1 auto; min-width:0; background:#11141c; color:#e8ecf6; font-size:13px; }
.ko-top { display:flex; align-items:center; gap:6px; padding:6px 8px; border-bottom:1px solid rgba(255,255,255,.08); flex-wrap:nowrap; overflow-x:auto; }
.ko-name { flex:1 1 140px; min-width:110px; background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.1); color:inherit; border-radius:8px; padding:7px 10px; font-size:13px; }
.ko-tabs { display:flex; gap:4px; background:rgba(255,255,255,.06); border-radius:10px; padding:3px; }
.ko-tab { border:0; background:transparent; color:#9fb0cc; padding:6px 12px; border-radius:8px; font-size:12.5px; cursor:pointer; white-space:nowrap; }
.ko-tab.on { background:#2f6bff; color:#fff; font-weight:600; }
.ko-btn { border:1px solid rgba(255,255,255,.12); background:rgba(255,255,255,.06); color:#dbe4f5; border-radius:8px; padding:7px 11px; font-size:12.5px; cursor:pointer; white-space:nowrap; }
.ko-btn:active { background:rgba(255,255,255,.14); }
.ko-btn.primary { background:#2f6bff; border-color:#2f6bff; color:#fff; }
.ko-btn.ghost { background:transparent; }
.ko-tools { display:flex; align-items:center; gap:5px; padding:6px 8px; border-bottom:1px solid rgba(255,255,255,.08); overflow-x:auto; }
.ko-tool { border:0; background:rgba(255,255,255,.05); color:#cfd9ea; min-width:34px; height:32px; border-radius:8px; font-size:13px; cursor:pointer; padding:0 9px; }
.ko-tool.on { background:#2f6bff; color:#fff; }
.ko-tool:active { background:rgba(255,255,255,.16); }
.ko-sep { width:1px; height:20px; background:rgba(255,255,255,.14); margin:0 4px; flex:0 0 auto; }
.ko-main { flex:1; min-height:0; display:flex; flex-direction:column; overflow:hidden; }
.ko-status { display:flex; align-items:center; gap:10px; padding:5px 10px; border-top:1px solid rgba(255,255,255,.08); color:#8b9ab5; font-size:11.5px; }
.ko-status .sp { flex:1 }
/* 文档 */
.ko-docwrap { flex:1; overflow:auto; background:#0c0f15; padding:14px 12px 40px; -webkit-overflow-scrolling:touch; }
.ko-page { max-width:820px; margin:0 auto; background:#fff; color:#17181c; border-radius:6px; padding:28px 26px 44px; min-height:85%; box-shadow:0 12px 40px rgba(0,0,0,.45); outline:0; line-height:1.7; font-size:15px; }
.ko-page:empty:before { content:'开始输入…'; color:#9aa3b2; }
.ko-page h1 { font-size:1.7em; margin:.3em 0 .5em; }
.ko-page h2 { font-size:1.35em; margin:.7em 0 .4em; }
.ko-page h3 { font-size:1.15em; margin:.7em 0 .35em; }
.ko-page p { margin:.55em 0; }
.ko-page ul,.ko-page ol { padding-left:1.4em; margin:.5em 0; }
.ko-page img { max-width:100%; border-radius:6px; }
.ko-page table { border-collapse:collapse; width:100%; font-size:13px; }
.ko-page td,.ko-page th { border:1px solid #cfd6e3; padding:5px 7px; }
/* 表格 */
.ko-sheetwrap { flex:1; overflow:auto; background:#0c0f15; -webkit-overflow-scrolling:touch; }
.ko-fbar { display:flex; align-items:center; gap:8px; padding:6px 8px; background:#151a24; border-bottom:1px solid rgba(255,255,255,.08); }
.ko-ref { min-width:54px; text-align:center; font-family:ui-monospace,Menlo,monospace; color:#9fb0cc; font-size:12px; background:rgba(255,255,255,.06); border-radius:6px; padding:5px 6px; }
.ko-finput { flex:1; background:rgba(255,255,255,.06); border:1px solid rgba(255,255,255,.1); color:#fff; border-radius:6px; padding:6px 9px; font-size:12.5px; font-family:ui-monospace,Menlo,monospace; }
table.ko-grid { border-collapse:separate; border-spacing:0; font-size:12.5px; }
table.ko-grid th { background:#1a2030; color:#93a4c2; font-weight:500; height:26px; min-width:96px; border-right:1px solid #262e40; border-bottom:1px solid #262e40; position:sticky; top:0; z-index:2; font-size:11.5px; }
table.ko-grid td { min-width:96px; height:30px; background:#121722; border-right:1px solid #222a38; border-bottom:1px solid #222a38; padding:0; }
table.ko-grid td .v { padding:6px 7px; min-height:18px; white-space:pre; overflow:hidden; text-overflow:ellipsis; max-width:180px; }
table.ko-grid td.sel { background:#1d2c4d; box-shadow:inset 0 0 0 2px #2f6bff; }
table.ko-grid td .ed { width:100%; border:0; background:#0e1420; color:#fff; padding:6px 7px; font:inherit; outline:2px solid #2f6bff; }
table.ko-grid th.rownum { min-width:38px; width:38px; position:sticky; left:0; z-index:3; }
table.ko-grid td.rownum { position:sticky; left:0; z-index:1; background:#161c28; color:#7d8dab; text-align:center; font-size:11.5px; min-width:38px; width:38px; }
/* 演示 */
.ko-slidewrap { flex:1; display:flex; min-height:0; background:#0c0f15; }
.ko-slidelist { width:132px; flex:0 0 132px; overflow-y:auto; border-right:1px solid rgba(255,255,255,.08); padding:8px; display:flex; flex-direction:column; gap:8px; }
.ko-thumb { border:2px solid transparent; border-radius:8px; overflow:hidden; background:#fff; cursor:pointer; position:relative; aspect-ratio:16/9; }
.ko-thumb.on { border-color:#2f6bff; }
.ko-thumb .n { position:absolute; left:4px; bottom:3px; font-size:10px; color:#5a6478; }
.ko-thumb .mini { padding:6px 7px; color:#1b2030; font-size:7px; line-height:1.25; height:100%; overflow:hidden; }
.ko-stagewrap { flex:1; min-width:0; display:flex; flex-direction:column; }
.ko-stage { flex:1; margin:10px; border-radius:10px; background:#fff; position:relative; overflow:hidden; box-shadow:0 10px 30px rgba(0,0,0,.4); touch-action:manipulation; }
.ko-shape { position:absolute; outline:1px dashed transparent; white-space:pre-wrap; overflow:hidden; padding:2px 4px; border-radius:3px; }
.ko-shape.on { outline:2px solid #2f6bff; }
.ko-shape[contenteditable=true] { outline:2px solid #2f6bff; background:rgba(47,107,255,.04); }
.ko-slidefoot { display:flex; gap:8px; padding:0 12px 10px; align-items:center; }
.ko-empty { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; color:#8b9ab5; padding:30px; text-align:center; }
.ko-openlist { position:absolute; z-index:8; background:#161c28; border:1px solid rgba(255,255,255,.14); border-radius:10px; box-shadow:0 20px 50px rgba(0,0,0,.55); padding:6px; max-height:60%; overflow:auto; width:260px; }
.ko-openlist button { display:flex; width:100%; text-align:left; gap:8px; align-items:center; background:transparent; border:0; color:#dbe4f5; padding:8px 10px; border-radius:7px; font-size:12.5px; }
.ko-openlist button:hover { background:rgba(255,255,255,.08); }
.ko-openlist small { color:#8091ad; margin-left:auto; }
@media (max-width:760px){ .ko-slidelist{ width:92px; flex-basis:92px; } .ko-page{ padding:20px 16px 34px; font-size:14px; } }
`;

  /* ---------- 数据模型 ---------- */
  function newDoc(title) {
    return { type: 'kdoc', title: title || '未命名文档', html: '<h1>' + (title || '未命名文档') + '</h1><p>开始输入…</p>', v: 1 };
  }
  function newSheet(title) {
    const rows = [['项目', '数量', '单价', '金额']];
    for (let i = 1; i <= 12; i++) rows.push(['', '', '', (i > 1 ? '' : '')]);
    rows[1] = ['示例 A', '2', '15', '=B2*C2'];
    rows[2] = ['示例 B', '3', '8', '=B3*C3'];
    rows[3] = ['合计', '', '', '=SUM(D2:D3)'];
    return { type: 'ksheet', title: title || '未命名表格', rows: rows, cols: 10, v: 1 };
  }
  function newSlide(title) {
    return {
      type: 'kslide', title: title || '未命名演示', v: 1,
      slides: [{
        bg: '#ffffff', shapes: [
          { x: 0.7, y: 1.65, w: 8.6, h: 1.0, text: title || '未命名演示', size: 40, bold: true, color: '#1b2030', align: 'l' },
          { x: 0.7, y: 2.75, w: 8.6, h: 0.7, text: '副标题 · 点击文字直接编辑', size: 18, color: '#5b6478', align: 'l' },
        ]
      }]
    };
  }

  /* ---------- 表格公式 ---------- */
  function refToXY(ref) {
    const m = /^([A-Z]+)(\d+)$/.exec(ref.toUpperCase());
    if (!m) return null;
    let x = 0;
    for (let i = 0; i < m[1].length; i++) x = x * 26 + (m[1].charCodeAt(i) - 64);
    return { x: x - 1, y: parseInt(m[2], 10) - 1 };
  }
  function xyToRef(x, y) {
    let s = '', n = x + 1;
    while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
    return s + (y + 1);
  }
  function cellValue(rows, x, y, depth) {
    const row = rows[y];
    if (!row) return 0;
    const raw = row[x];
    if (raw == null || raw === '') return 0;
    const s = String(raw);
    if (s[0] === '=') return evalFormula(s.slice(1), rows, (depth || 0) + 1);
    const n = Number(s);
    return isNaN(n) ? s : n;
  }
  function expandRange(expr, rows) {
    return expr.replace(/^([A-Z]+\d+):([A-Z]+\d+)$/i, function (_, a, b) {
      const A = refToXY(a), B = refToXY(b);
      if (!A || !B) return '0';
      const vals = [];
      for (let y = Math.min(A.y, B.y); y <= Math.max(A.y, B.y); y++) {
        for (let x = Math.min(A.x, B.x); x <= Math.max(A.x, B.x); x++) {
          const v = cellValue(rows, x, y);
          if (typeof v === 'number') vals.push(v); else if (v !== '') vals.push('"' + String(v).replace(/"/g, '') + '"');
        }
      }
      return '(' + (vals.length ? vals.join(',') : '0') + ')';
    });
  }
  function evalFormula(expr, rows, depth) {
    if (depth > 6) return '#CYCLE';
    try {
      let e = String(expr).trim();
      // 函数
      e = e.replace(/\b(SUM|AVERAGE|AVG|MAX|MIN|COUNT)\s*\(([^()]*)\)/gi, function (_, fn, inner) {
        const ranges = inner.split(',');
        const collected = [];
        ranges.forEach(function (part) {
          const p = part.trim();
          if (/^[A-Z]+\d+:[A-Z]+\d+$/i.test(p)) {
            const A = refToXY(p.split(':')[0]), B = refToXY(p.split(':')[1]);
            if (A && B) {
              for (let y = Math.min(A.y, B.y); y <= Math.max(A.y, B.y); y++) {
                for (let x = Math.min(A.x, B.x); x <= Math.max(A.x, B.x); x++) collected.push(cellValue(rows, x, y, depth));
              }
            }
          } else if (/^[A-Z]+\d+$/i.test(p)) {
            const A = refToXY(p);
            if (A) collected.push(cellValue(rows, A.x, A.y, depth));
          } else {
            const n = Number(p); collected.push(isNaN(n) ? p : n);
          }
        });
        const nums = collected.filter(function (v) { return typeof v === 'number' && !isNaN(v); });
        const name = fn.toUpperCase();
        if (name === 'SUM') return String(nums.reduce(function (a, b) { return a + b; }, 0));
        if (name === 'AVERAGE' || name === 'AVG') return nums.length ? String(nums.reduce(function (a, b) { return a + b; }, 0) / nums.length) : '0';
        if (name === 'MAX') return nums.length ? String(Math.max.apply(null, nums)) : '0';
        if (name === 'MIN') return nums.length ? String(Math.min.apply(null, nums)) : '0';
        if (name === 'COUNT') return String(nums.length);
        return '0';
      });
      // 单元格引用
      e = e.replace(/[A-Z]+\d+/gi, function (m) {
        const A = refToXY(m);
        if (!A) return '0';
        const v = cellValue(rows, A.x, A.y, depth);
        return typeof v === 'number' ? String(v) : '"' + String(v).replace(/"/g, '') + '"';
      });
      if (!/^[0-9+\-*/%()., "\s]*$/.test(e)) return '#ERR';
      const n = Function('"use strict";return (' + e + ')')();
      if (typeof n !== 'number' || !isFinite(n)) return typeof n === 'string' ? n : '#ERR';
      return Math.round(n * 1e10) / 1e10;
    } catch (err) { return '#ERR'; }
  }
  function display(rows, x, y) {
    const raw = (rows[y] || [])[x];
    if (raw == null || raw === '') return '';
    const s = String(raw);
    if (s[0] === '=') {
      const v = cellValue(rows, x, y, 0);
      return String(v);
    }
    return s;
  }

  /* ---------- 应用 ---------- */
  function OfficeApp(opts) {
    opts = opts || {};
    const mode = opts.arg === 'sheet' ? 'sheet' : opts.arg === 'slide' ? 'slide' : 'doc';
    return { title: 'Keray Office', icon: 'doc', w: 1080, h: 700, mount: function (body, api, o) { mount(body, api, Object.assign({}, o, { mode: mode })); } };
  }

  function mount(body, api, opts) {
    body.innerHTML = '<style>' + CSS + '</style><div class="ko"></div>';
    const root = body.querySelector('.ko');
    let mode = opts.mode || 'doc';

    let model = opts.path ? loadPath(opts.path) : (mode === 'doc' ? newDoc() : mode === 'sheet' ? newSheet() : newSlide());
    if (!model) model = mode === 'doc' ? newDoc() : mode === 'sheet' ? newSheet() : newSlide();

    let filePath = opts.path || '';
    let dirty = false;

    root.innerHTML = `
      <div class="ko-top">
        <button class="ko-btn ghost" data-a="open" title="打开">📂 打开</button>
        <input class="ko-name" id="koName" value="">
        <div class="ko-tabs">
          <button class="ko-tab" data-mode="doc">文档</button>
          <button class="ko-tab" data-mode="sheet">表格</button>
          <button class="ko-tab" data-mode="slide">演示</button>
        </div>
        <button class="ko-btn" data-a="save">保存</button>
        <button class="ko-btn primary" data-a="export">导出</button>
      </div>
      <div class="ko-tools" id="koTools"></div>
      <div class="ko-main" id="koMain"></div>
      <div class="ko-status"><span id="koInfo"></span><span class="sp"></span><span id="koHint">自动保存</span></div>`;

    const nameEl = root.querySelector('#koName');
    const mainEl = root.querySelector('#koMain');
    const toolsEl = root.querySelector('#koTools');
    const infoEl = root.querySelector('#koInfo');

    nameEl.value = model.title || '未命名';
    nameEl.addEventListener('input', function () { model.title = nameEl.value.trim() || '未命名'; markDirty(); });

    root.querySelectorAll('.ko-tab').forEach(function (b) {
      b.addEventListener('click', function () {
        const m = b.dataset.mode;
        if (m === mode) return;
        saveNow(true);
        mode = m;
        model = m === 'doc' ? newDoc() : m === 'sheet' ? newSheet() : newSlide();
        filePath = '';
        nameEl.value = model.title;
        render();
      });
    });

    root.querySelector('[data-a="open"]').addEventListener('click', openPanel);
    root.querySelector('[data-a="save"]').addEventListener('click', function () { saveNow(false); toast('已保存到「文档」'); });
    root.querySelector('[data-a="export"]').addEventListener('click', doExport);

    function markDirty() {
      dirty = true;
      root.querySelector('#koHint').textContent = '未保存';
    }

    function saveNow(silent) {
      const ext = mode === 'doc' ? '.kdoc' : mode === 'sheet' ? '.ksheet' : '.kslide';
      const kind = ext.slice(1);
      if (!filePath) {
        const base = (model.title || '未命名').replace(/[\\/:*?"<>|]/g, '-');
        const name = FS().uniqueName(DOC_DIR, base, ext);
        filePath = DOC_DIR + '/' + name;
      }
      const ok = FS().write(filePath, JSON.stringify(model), kind);
      if (ok) { dirty = false; root.querySelector('#koHint').textContent = '已保存 ' + new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }); }
      else if (!silent) toast('保存失败：文档目录不可写');
      return ok;
    }

    function loadPath(path) {
      try {
        const raw = FS().read(path);
        if (!raw) return null;
        const m = JSON.parse(raw);
        if (!m || !m.type) return null;
        return m;
      } catch (e) { return null; }
    }

    function openPanel() {
      const files = FS().list(DOC_DIR).filter(function (f) {
        return f.type === 'file' && /\.(kdoc|ksheet|kslide)$/i.test(f.name);
      });
      const box = document.createElement('div');
      box.className = 'ko-openlist';
      box.innerHTML = '<div style="padding:6px 8px;color:#8b9ab5;font-size:11.5px">文档目录中的 Keray 文件</div>' +
        (files.length ? files.map(function (f) {
          return '<button data-p="' + f.name + '"><span>📄</span><b>' + f.name.replace(/\.(kdoc|ksheet|kslide)$/i, '') + '</b><small>' + f.kind.toUpperCase() + '</small></button>';
        }).join('') : '<div style="padding:14px;color:#8091ad">还没有文件，先新建一个。</div>');
      root.querySelector('.ko-top').appendChild(box);
      box.addEventListener('click', function (e) {
        const b = e.target.closest('button[data-p]');
        if (!b) return;
        const path = DOC_DIR + '/' + b.dataset.p;
        const m = loadPath(path);
        box.remove();
        if (!m) return toast('文件无法解析');
        saveNow(true);
        model = m; filePath = path;
        mode = m.type === 'ksheet' ? 'sheet' : m.type === 'kslide' ? 'slide' : 'doc';
        nameEl.value = model.title || '未命名';
        render();
      });
      setTimeout(function () {
        document.addEventListener('pointerdown', function hide(ev) {
          if (!box.contains(ev.target)) { box.remove(); document.removeEventListener('pointerdown', hide); }
        });
      }, 0);
    }

    function doExport() {
      if (!window.KerayExport) return toast('导出模块未加载');
      saveNow(true);
      const base = (model.title || 'Keray').replace(/[\\/:*?"<>|]/g, '-');
      try {
        if (mode === 'doc') {
          const r = KerayExport.docx({ html: model.html, name: base });
          KerayExport.saveBytes(r.bytes, r.name, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        } else if (mode === 'sheet') {
          // 导出前把公式单元格换成 {f, v}，让 Excel 打开即为计算结果（并可自行重算）
          const rowsX = model.rows.map(function (row, y) {
            return (row || []).map(function (v, x) {
              if (v == null) return '';
              const s = String(v);
              if (s.charAt(0) !== '=') return v;
              const val = cellValue(model.rows, x, y, 0);
              const num = typeof val === 'number' && isFinite(val) ? val : null;
              if (num === null) return s;
              return { f: s.slice(1), v: num };
            });
          });
          const r = KerayExport.xlsx({ sheets: [{ name: model.title || 'Sheet1', rows: rowsX }], name: base });
          KerayExport.saveBytes(r.bytes, r.name, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        } else {
          const shapes = [];
          model.slides.forEach(function (s) { (s.shapes || []).forEach(function (sh) { shapes.push(sh); }); });
          const slideList = model.slides.map(function (s) {
            return {
              bg: (s.bg || '#ffffff').replace('#', ''),
              shapes: (s.shapes || []).map(function (sh) {
                return {
                  x: sh.x, y: sh.y, w: sh.w, h: sh.h, text: sh.text,
                  size: sh.size || 18, bold: !!sh.bold, color: (sh.color || '#1b2030').replace('#', ''), align: sh.align || 'l'
                };
              })
            };
          });
          const r = KerayExport.pptx({ slides: slideList, name: base });
          KerayExport.saveBytes(r.bytes, r.name, 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
        }
        toast('已导出 ' + (mode === 'doc' ? '.docx' : mode === 'sheet' ? '.xlsx' : '.pptx') + '，见浏览器下载');
      } catch (e) {
        console.error(e);
        toast('导出失败：' + e.message);
      }
    }

    /* ---------- 文档 ---------- */
    function renderDoc() {
      toolsEl.innerHTML = `
        <button class="ko-tool" data-cmd="bold" title="加粗"><b>B</b></button>
        <button class="ko-tool" data-cmd="italic" title="斜体"><i>I</i></button>
        <button class="ko-tool" data-cmd="underline" title="下划线"><u>U</u></button>
        <span class="ko-sep"></span>
        <button class="ko-tool" data-cmd="formatBlock" data-val="h1">H1</button>
        <button class="ko-tool" data-cmd="formatBlock" data-val="h2">H2</button>
        <button class="ko-tool" data-cmd="formatBlock" data-val="p">正文</button>
        <span class="ko-sep"></span>
        <button class="ko-tool" data-cmd="insertUnorderedList" title="列表">•≡</button>
        <button class="ko-tool" data-cmd="insertOrderedList" title="编号">1≡</button>
        <button class="ko-tool" data-cmd="justifyLeft" title="左对齐">⇤</button>
        <button class="ko-tool" data-cmd="justifyCenter" title="居中">↔</button>
        <span class="ko-sep"></span>
        <label class="ko-tool" style="display:inline-flex;align-items:center;gap:4px" title="字色">🎨<input type="color" id="koColor" value="#1b2030" style="width:22px;height:20px;border:0;background:transparent"></label>
        <label class="ko-tool" style="display:inline-flex;align-items:center;gap:4px" title="插入图片">🖼<input type="file" id="koImg" accept="image/*" style="display:none"></label>
        <span class="ko-sep"></span>
        <button class="ko-tool" data-cmd="undo" title="撤销">↶</button>
        <button class="ko-tool" data-cmd="redo" title="重做">↷</button>`;

      mainEl.innerHTML = '<div class="ko-docwrap"><div class="ko-page" id="koPage" contenteditable="true" spellcheck="false"></div></div>';
      const page = mainEl.querySelector('#koPage');
      page.innerHTML = model.html || '<p></p>';

      page.addEventListener('input', function () {
        model.html = page.innerHTML;
        markDirty();
        updateInfo();
      });

      toolsEl.querySelectorAll('.ko-tool[data-cmd]').forEach(function (b) {
        b.addEventListener('pointerdown', function (e) { e.preventDefault(); });
        b.addEventListener('click', function () {
          page.focus();
          const cmd = b.dataset.cmd;
          if (cmd === 'formatBlock') document.execCommand('formatBlock', false, '<' + b.dataset.val + '>');
          else document.execCommand(cmd, false, null);
          model.html = page.innerHTML; markDirty();
          syncToolState();
        });
      });

      toolsEl.querySelector('#koColor').addEventListener('input', function (e) {
        page.focus();
        document.execCommand('styleWithCSS', false, true);
        document.execCommand('foreColor', false, e.target.value);
        model.html = page.innerHTML; markDirty();
      });

      toolsEl.querySelectorAll('label')[1].addEventListener('click', function () {
        toolsEl.querySelector('#koImg').click();
      });
      toolsEl.querySelector('#koImg').addEventListener('change', function (e) {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const fr = new FileReader();
        fr.onload = function () {
          page.focus();
          document.execCommand('insertImage', false, fr.result);
          model.html = page.innerHTML; markDirty();
        };
        fr.readAsDataURL(f);
      });

      try { document.execCommand('styleWithCSS', false, true); } catch (e) { }

      function syncToolState() {
        ['bold', 'italic', 'underline', 'insertUnorderedList', 'insertOrderedList'].forEach(function (c) {
          const b = toolsEl.querySelector('[data-cmd="' + c + '"]');
          if (!b) return;
          let on = false;
          try { on = document.queryCommandState(c); } catch (e) { }
          b.classList.toggle('on', !!on);
        });
      }
      page.addEventListener('keyup', syncToolState);
      page.addEventListener('mouseup', syncToolState);

      updateInfo();
    }

    function updateInfo() {
      if (mode === 'doc') {
        const text = (model.html || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ');
        infoEl.textContent = '字数 ' + text.replace(/\s+/g, ' ').trim().length + ' · 文档';
      } else if (mode === 'sheet') {
        infoEl.textContent = '区域 ' + model.rows.length + ' 行 × ' + (model.cols || 10) + ' 列 · 支持 =A1+B1、=SUM(A1:A5)';
      } else {
        infoEl.textContent = '共 ' + model.slides.length + ' 页 · 16:9';
      }
    }

    /* ---------- 表格 ---------- */
    let selXY = { x: 0, y: 0 };

    function renderSheet() {
      const cols = Math.max(model.cols || 10, 10);
      const shown = Math.max(model.rows.length + 8, 22);
      toolsEl.innerHTML = `
        <button class="ko-tool" data-s="addrow">＋行</button>
        <button class="ko-tool" data-s="delrow">－行</button>
        <button class="ko-tool" data-s="addcol">＋列</button>
        <button class="ko-tool" data-s="delcol">－列</button>
        <span class="ko-sep"></span>
        <button class="ko-tool" data-s="bold">B</button>
        <span class="ko-sep"></span>
        <button class="ko-tool" data-s="clear">清空</button>`;

      mainEl.innerHTML = '<div class="ko-fbar"><span class="ko-ref" id="kRef">A1</span><input class="ko-finput" id="kF" placeholder="输入内容，或 =SUM(A1:A5)"></div>' +
        '<div class="ko-sheetwrap"><table class="ko-grid" id="kGrid"></table></div>';

      const grid = mainEl.querySelector('#kGrid');
      const f = mainEl.querySelector('#kF');
      const refEl = mainEl.querySelector('#kRef');

      function build() {
        let h = '<tr><th class="rownum"></th>' + Array.from({ length: cols }, function (_, c) { return '<th>' + xyToRef(c, 0).replace('1', '') + '</th>'; }).join('') + '</tr>';
        for (let r = 0; r < shown; r++) {
          h += '<tr><td class="rownum">' + (r + 1) + '</td>';
          for (let c = 0; c < cols; c++) {
            h += '<td data-x="' + c + '" data-y="' + r + '"><div class="v">' + escapeHtml(display(model.rows, c, r)) + '</div></td>';
          }
          h += '</tr>';
        }
        grid.innerHTML = h;
        paintSel();
      }
      build();

      function paintSel() {
        grid.querySelectorAll('td.sel').forEach(function (td) { td.classList.remove('sel'); });
        const td = grid.querySelector('td[data-x="' + selXY.x + '"][data-y="' + selXY.y + '"]');
        if (td) td.classList.add('sel');
        refEl.textContent = xyToRef(selXY.x, selXY.y);
        const raw = (model.rows[selXY.y] || [])[selXY.x] || '';
        f.value = raw;
      }

      grid.addEventListener('click', function (e) {
        const td = e.target.closest('td[data-x]');
        if (!td) return;
        selXY = { x: +td.dataset.x, y: +td.dataset.y };
        paintSel();
        f.focus();
      });

      function commit(v) {
        while (model.rows.length <= selXY.y) model.rows.push([]);
        const row = model.rows[selXY.y];
        while (row.length < selXY.x) row.push('');
        row[selXY.x] = v;
        model.rows = model.rows.map(function (r) { return r || []; });
        markDirty();
        build();
        f.value = v;
      }

      f.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { commit(f.value); e.preventDefault(); selXY.y = Math.min(selXY.y + 1, shown - 1); paintSel(); }
      });
      f.addEventListener('blur', function () { if (f.value !== ((model.rows[selXY.y] || [])[selXY.x] || '')) commit(f.value); });

      toolsEl.querySelectorAll('[data-s]').forEach(function (b) {
        b.addEventListener('click', function () {
          const a = b.dataset.s;
          if (a === 'addrow') model.rows.push([]);
          if (a === 'delrow') model.rows.pop();
          if (a === 'addcol') model.cols = (model.cols || 10) + 1;
          if (a === 'delcol') model.cols = Math.max(4, (model.cols || 10) - 1);
          if (a === 'clear') { model.rows = [[]]; toast('已清空表格'); }
          markDirty(); renderSheet();
        });
      });

      updateInfo();
    }

    function escapeHtml(s) {
      return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    /* ---------- 演示 ---------- */
    let curSlide = 0;
    let selShape = -1;

    function renderSlide() {
      if (!model.slides.length) model.slides.push({ bg: '#ffffff', shapes: [] });
      curSlide = Math.min(curSlide, model.slides.length - 1);

      toolsEl.innerHTML = `
        <button class="ko-tool" data-p="addtext">＋文本</button>
        <button class="ko-tool" data-p="addtitle">＋标题</button>
        <button class="ko-tool" data-p="bg">背景</button>
        <span class="ko-sep"></span>
        <button class="ko-tool" data-p="bigger">A＋</button>
        <button class="ko-tool" data-p="smaller">A－</button>
        <button class="ko-tool" data-p="bold">B</button>
        <span class="ko-sep"></span>
        <button class="ko-tool" data-p="new">＋页</button>
        <button class="ko-tool" data-p="del">删页</button>`;

      mainEl.innerHTML = '<div class="ko-slidewrap"><div class="ko-slidelist" id="kList"></div>' +
        '<div class="ko-stagewrap"><div class="ko-stage" id="kStage"></div>' +
        '<div class="ko-slidefoot"><button class="ko-btn" id="kPrev">上一页</button><span id="kPage" style="color:#8b9ab5;font-size:12px"></span><span style="flex:1"></span><button class="ko-btn" id="kNext">下一页</button></div></div></div>';

      const stage = mainEl.querySelector('#kStage');
      const listEl = mainEl.querySelector('#kList');

      function drawList() {
        listEl.innerHTML = model.slides.map(function (s, i) {
          const first = (s.shapes || [])[0];
          return '<button class="ko-thumb' + (i === curSlide ? ' on' : '') + '" data-i="' + i + '">' +
            '<div class="mini" style="background:' + (s.bg || '#fff') + ';color:' + ((first && first.color) || '#1b2030') + '">' +
            escapeHtml((first && first.text) || '空白页') + '</div><span class="n">' + (i + 1) + '</span></button>';
        }).join('');
        listEl.querySelectorAll('.ko-thumb').forEach(function (b) {
          b.addEventListener('click', function () { curSlide = +b.dataset.i; renderSlide(); });
        });
      }

      function drawStage() {
        const s = model.slides[curSlide];
        stage.style.background = s.bg || '#fff';
        stage.innerHTML = '';
        const scale = stage.clientWidth / 960 || 0.5;
        (s.shapes || []).forEach(function (sh, i) {
          const el = document.createElement('div');
          el.className = 'ko-shape' + (i === selShape ? ' on' : '');
          el.dataset.i = i;
          el.style.left = (sh.x * 960 / 10) * scale + 'px';
          el.style.top = (sh.y * 540 / 5.625) * scale + 'px';
          el.style.width = (sh.w * 960 / 10) * scale + 'px';
          el.style.height = (sh.h * 540 / 5.625) * scale + 'px';
          el.style.fontSize = Math.max(9, (sh.size || 18) * scale * (960 / 10) / 96) + 'px';
          el.style.color = sh.color || '#1b2030';
          el.style.fontWeight = sh.bold ? '700' : '400';
          el.style.textAlign = sh.align === 'c' ? 'center' : sh.align === 'r' ? 'right' : 'left';
          el.textContent = sh.text || '';
          el.addEventListener('pointerdown', function (e) { e.stopPropagation(); selectShape(i); });
          el.addEventListener('dblclick', function () { editShape(i, el); });
          stage.appendChild(el);
        });
      }

      function selectShape(i) {
        selShape = i;
        drawStage();
      }

      function editShape(i, el) {
        const s = model.slides[curSlide].shapes[i];
        el.contentEditable = 'true';
        el.focus();
        const sel = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(el); range.collapse(false); sel.removeAllRanges(); sel.addRange(range);
        const done = function () {
          s.text = el.textContent;
          el.contentEditable = 'false';
          markDirty();
          drawList();
          drawStage();
        };
        el.addEventListener('blur', done, { once: true });
      }

      stage.addEventListener('pointerdown', function () { selShape = -1; drawStage(); });
      drawList(); drawStage();
      mainEl.querySelector('#kPage').textContent = (curSlide + 1) + ' / ' + model.slides.length;
      mainEl.querySelector('#kPrev').onclick = function () { if (curSlide > 0) { curSlide--; selShape = -1; renderSlide(); } };
      mainEl.querySelector('#kNext').onclick = function () { if (curSlide < model.slides.length - 1) { curSlide++; selShape = -1; renderSlide(); } };

      toolsEl.querySelectorAll('[data-p]').forEach(function (b) {
        b.addEventListener('click', function () {
          const a = b.dataset.p;
          const s = model.slides[curSlide];
          if (a === 'addtext' || a === 'addtitle') {
            s.shapes.push({
              x: 0.8, y: a === 'addtitle' ? 0.7 : 2.2, w: 8.4, h: a === 'addtitle' ? 1 : 0.8,
              text: a === 'addtitle' ? '标题' : '正文文本', size: a === 'addtitle' ? 36 : 18,
              bold: a === 'addtitle', color: a === 'addtitle' ? '#1b2030' : '#3c4657', align: 'l'
            });
            selShape = s.shapes.length - 1;
          }
          if (a === 'bg') {
            const colors = ['#ffffff', '#0f1420', '#2f6bff', '#00b3a4', '#ff9f0a', '#f3f5fa'];
            const idx = colors.indexOf(s.bg);
            s.bg = colors[(idx + 1) % colors.length];
          }
          if (a === 'bigger' || a === 'smaller') {
            const sh = s.shapes[selShape];
            if (sh) sh.size = Math.max(9, Math.min(96, (sh.size || 18) + (a === 'bigger' ? 2 : -2)));
          }
          if (a === 'bold') {
            const sh = s.shapes[selShape];
            if (sh) sh.bold = !sh.bold;
          }
          if (a === 'new') { model.slides.splice(curSlide + 1, 0, { bg: '#ffffff', shapes: [] }); curSlide++; selShape = -1; }
          if (a === 'del') { if (model.slides.length > 1) { model.slides.splice(curSlide, 1); curSlide = Math.max(0, curSlide - 1); selShape = -1; } }
          markDirty(); renderSlide();
        });
      });

      updateInfo();
    }

    function render() {
      root.querySelectorAll('.ko-tab').forEach(function (b) { b.classList.toggle('on', b.dataset.mode === mode); });
      if (mode === 'doc') renderDoc();
      else if (mode === 'sheet') renderSheet();
      else renderSlide();
      root.querySelector('#koHint').textContent = filePath ? '已保存' : '自动保存';
    }

    /* 自动保存：输入停止 1.2s 后落盘 */
    let timer = null;
    root.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (mode === 'doc') {
          const page = root.querySelector('#koPage');
          if (page) model.html = page.innerHTML;
        }
        if (dirty) saveNow(true);
      }, 1200);
    });

    render();
  }

  window.KRS_APPS = window.KRS_APPS || {};
  window.KRS_APPS.office = OfficeApp;
  window.KerayOffice = { newDoc: newDoc, newSheet: newSheet, newSlide: newSlide };
})();
