/* ============================================================
   KRS virtual pc — 应用层
   每个应用返回 { title, icon, w, h, mount(body, api, opts) }
   ============================================================ */

(function () {
  const FS = window.KRS_FS;

  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };

  const pad = n => String(n).padStart(2, '0');
  const fmtDate = ts => {
    const d = new Date(ts || Date.now());
    return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };
  const fmtSize = b => {
    if (!b) return '0 KB';
    if (b < 1024) return b + ' B';
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB';
    return (b / 1024 / 1024).toFixed(1) + ' MB';
  };
  const kindOf = name => {
    const ext = (name.split('.').pop() || '').toLowerCase();
    if (['txt'].includes(ext)) return '文本文档';
    if (['md'].includes(ext)) return 'Markdown 文档';
    if (['png', 'jpg', 'jpeg', 'svg', 'webp'].includes(ext)) return '图像';
    if (['mp3', 'wav'].includes(ext)) return '音频';
    return ext ? ext.toUpperCase() + ' 文件' : '文件';
  };
  const iconOf = n => {
    if (n.type === 'folder') return 'folder';
    const ext = (n.name.split('.').pop() || '').toLowerCase();
    if (ext === 'md') return 'doc';
    if (['png', 'jpg', 'jpeg', 'svg', 'webp'].includes(ext)) return 'wallpaper';
    return 'file';
  };
  const SVG = (n, s2) => window.KRS_icon(n, s2);

  const paths = {
    'this-pc': 'C:',
    'desktop': 'C:/Users/KRS/Desktop',
    'documents': 'C:/Users/KRS/Documents',
    'downloads': 'C:/Users/KRS/Downloads',
    'pictures': 'C:/Users/KRS/Pictures',
    'recycle': 'C:/Users/KRS/Desktop'
  };

  /* =========================================================
     资源管理器
     ========================================================= */
  function explorer(opts) {
    let current = paths[(opts && opts.arg) || 'this-pc'] || 'C:';
    const hist = [current];
    let hi = 0;

    return {
      title: (opts && opts.arg === 'documents') ? '文档' : '此电脑',
      icon: 'pc', w: 940, h: 600,
      mount(body, api) {
        const wrap = el('div', 'app');
        const toolbar = el('div', 'toolbar');
        const split = el('div', 'split');
        const side = el('div', 'sidebar');
        const mainCol = el('div', 'files');
        const cols = el('div', 'cols', '<span>名称</span><span>修改日期</span><span>类型</span>');
        const list = el('div', 'file-list');
        const status = el('div', 'statusbar');

        toolbar.innerHTML = `
          <button class="tb-action" data-nav="back" title="后退"><span class="i">←</span></button>
          <button class="tb-action" data-nav="up" title="上一级"><span class="i">↑</span></button>
          <button class="tb-action" data-nav="refresh" title="刷新"><span class="i">↻</span></button>
          <div class="addr"></div>
          <button class="tb-action" data-nav="newfolder"><span class="i">${SVG("plus",14)}</span>新建文件夹</button>
          <button class="tb-action" data-nav="newfile"><span class="i">${SVG("doc",14)}</span>新建文档</button>`;

        const addr = toolbar.querySelector('.addr');

        const sideDefs = [
          ['this-pc', 'pc', '此电脑'],
          ['desktop', 'display', '桌面'],
          ['documents', 'folder', '文档'],
          ['downloads', 'download', '下载'],
          ['pictures', 'wallpaper', '图片'],
        ];
        side.innerHTML = '<div class="side-title">快速访问</div>';
        sideDefs.forEach(([k, ic, label]) => {
          const b = el('button', 'side-item', `<span class="i">${SVG(ic,15)}</span>${label}`);
          b.dataset.path = paths[k];
          b.addEventListener('click', () => go(paths[k]));
          side.appendChild(b);
        });

        mainCol.append(cols, list, status);
        split.append(side, mainCol);
        wrap.append(toolbar, split);
        body.appendChild(wrap);

        function go(p, record) {
          const n = FS.find(p);
          if (!n) return;
          current = p;
          if (record !== false) {
            hist.splice(hi + 1);
            hist.push(p);
            hi = hist.length - 1;
          }
          render();
        }

        function render() {
          const node = FS.find(current);
          if (!node) { current = 'C:'; return render(); }

          addr.textContent = current;
          const base = current.split('/').pop();
          api.setTitle(/^C:?$/.test(current) ? '此电脑' : (base || '此电脑'));

          const items = FS.list(current);
          list.innerHTML = '';
          side.querySelectorAll('.side-item').forEach(b => b.classList.toggle('active', b.dataset.path === current));

          if (!items.length) {
            list.innerHTML = '<div class="empty"><span style="font-size:2rem">${SVG("folder",34)}</span><span>此文件夹为空</span></div>';
          }

          items.forEach(n => {
            const full = current + '/' + n.name;
            const row = el('button', 'file-row');
            row.innerHTML = `
              <span class="fname"><span>${SVG(iconOf(n),16)}</span><span>${n.name}</span></span>
              <span class="fmeta">${fmtDate(n.mtime)}</span>
              <span class="fkind">${n.type === 'folder' ? '文件夹' : kindOf(n.name)}</span>`;
            row.addEventListener('dblclick', () => open(n, full));
            row.addEventListener('click', () => {
              list.querySelectorAll('.file-row.selected').forEach(x => x.classList.remove('selected'));
              row.classList.add('selected');
            });
            row.addEventListener('contextmenu', e => {
              e.preventDefault();
              rowMenu(e, n, full);
            });
            list.appendChild(row);
          });

          const used = FS.usage();
          status.textContent = `${items.length} 个项目 · 云端占用 ${fmtSize(used.bytes)} / 128 GB`;
        }

        function open(n, full) {
          if (n.type === 'folder') return go(full);
          window.KRS_openApp('notepad', { path: full });
        }

        function rowMenu(e, n, full) {
          document.querySelectorAll('.ctx-menu').forEach(m => { if (m.dataset.inner) m.remove(); });
          const menu = el('div', 'ctx-menu');
          menu.dataset.inner = '1';
          menu.style.left = Math.min(e.clientX, window.innerWidth - 220) + 'px';
          menu.style.top = Math.min(e.clientY, window.innerHeight - 160) + 'px';
          menu.innerHTML = `
            <button data-a="open"><span>↗</span>打开</button>
            <button data-a="rename"><span>${SVG("file",14)}</span>重命名</button>
            <button data-a="delete"><span>${SVG("bin",14)}</span>删除</button>`;
          document.body.appendChild(menu);
          const off = () => { menu.remove(); document.removeEventListener('click', off); };
          setTimeout(() => document.addEventListener('click', off), 0);

          menu.addEventListener('click', ev => {
            const a = ev.target.closest('button')?.dataset.a;
            if (!a) return;
            if (a === 'open') open(n, full);
            if (a === 'rename') {
              const nn = window.prompt('新名称', n.name);
              if (nn && nn.trim()) { FS.rename(full, nn.trim()); render(); }
            }
            if (a === 'delete') {
              if (window.confirm(`删除「${n.name}」？`)) { FS.remove(full); render(); api.toast('已删除 ' + n.name); }
            }
            off();
          });
        }

        toolbar.addEventListener('click', e => {
          const btn = e.target.closest('[data-nav]');
          if (!btn) return;
          const a = btn.dataset.nav;
          if (a === 'back') {
            if (hi > 0) { hi--; go(hist[hi], false); }
          } else if (a === 'up') {
            const p = current.split('/');
            if (p.length > 1) go(p.slice(0, -1).join('/'));
          } else if (a === 'refresh') {
            render();
          } else if (a === 'newfolder') {
            const name = window.prompt('文件夹名称', '新建文件夹');
            if (name && name.trim()) { FS.mkdir(current + '/' + name.trim()); render(); }
          } else if (a === 'newfile') {
            const name = FS.uniqueName(current, '新建文本文档', '.txt');
            FS.write(current + '/' + name, '');
            render();
          }
        });

        render();
      }
    };
  }

  /* =========================================================
     记事本
     ========================================================= */
  function notepad(opts) {
    const path0 = (opts && opts.path) || null;
    return {
      title: '记事本', icon: 'note', w: 820, h: 580,
      mount(body, api) {
        const wrap = el('div', 'app note-wrap');
        const menu = el('div', 'note-menu');
        menu.innerHTML = `
          <button data-n="new">新建</button>
          <button data-n="open">打开</button>
          <button data-n="save">保存</button>
          <button data-n="saveas">另存为</button>
          <span style="margin-left:auto;opacity:.55" class="note-path"></span>`;
        const ta = el('textarea', 'note-text');
        ta.spellcheck = false;
        const status = el('div', 'statusbar');
        const pathLabel = menu.querySelector('.note-path');

        let cur = path0;
        function load(p) {
          const content = FS.read(p);
          if (content == null) { api.toast('文件不存在：' + p); return; }
          cur = p;
          ta.value = content;
          pathLabel.textContent = p;
          api.setTitle(p.split('/').pop() + ' - 记事本');
          upd();
        }
        function upd() {
          const chars = ta.value.length;
          const lines = ta.value ? ta.value.split('\n').length : 1;
          status.textContent = `${lines} 行 · ${chars} 个字符 · UTF-8`;
        }

        wrap.append(menu, ta, status);
        body.appendChild(wrap);

        function suggest() {
          const base = 'C:/Users/KRS/Documents/';
          return base + FS.uniqueName(base, '无标题', '.txt');
        }

        menu.addEventListener('click', e => {
          const a = e.target.closest('[data-n]')?.dataset.n;
          if (!a) return;
          if (a === 'new') { cur = null; ta.value = ''; pathLabel.textContent = '未保存'; api.setTitle('无标题 - 记事本'); upd(); }
          if (a === 'open') {
            const docs = FS.list('C:/Users/KRS/Documents').filter(x => x.type === 'file');
            const desk = FS.list('C:/Users/KRS/Desktop').filter(x => x.type === 'file');
            const all = docs.map(x => 'C:/Users/KRS/Documents/' + x.name)
              .concat(desk.map(x => 'C:/Users/KRS/Desktop/' + x.name));
            const choice = window.prompt('输入文件路径：\n' + all.join('\n'), all[0] || suggest());
            if (choice) load(choice.trim());
          }
          if (a === 'save') {
            if (!cur) cur = suggest();
            FS.write(cur, ta.value, 'txt');
            pathLabel.textContent = cur;
            api.setTitle(cur.split('/').pop() + ' - 记事本');
            api.toast('已保存到 ' + cur.replace('C:/Users/KRS/', ''));
          }
          if (a === 'saveas') {
            const p = window.prompt('另存为', suggest());
            if (!p) return;
            cur = p.trim(); FS.write(cur, ta.value, 'txt');
            pathLabel.textContent = cur;
            api.toast('已另存为 ' + cur.split('/').pop());
          }
        });

        ta.addEventListener('input', upd);
        ta.addEventListener('keydown', e => {
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
            e.preventDefault();
            menu.querySelector('[data-n="save"]').click();
          }
        });

        if (cur) load(cur);
        else { pathLabel.textContent = '未保存'; api.setTitle('无标题 - 记事本'); upd(); ta.focus(); }
      }
    };
  }

  /* =========================================================
     终端
     ========================================================= */
  function terminal() {
    return {
      title: '终端 · PowerShell', icon: 'term', w: 860, h: 540,
      mount(body, api) {
        const wrap = el('div', 'term');
        const out = el('div', 'term-out');
        const line = el('div', 'term-in');
        const prompt = el('span', 'term-prompt', 'PS C:\\Users\\KRS&gt;');
        const input = el('input', 'term-input');
        input.spellcheck = false;
        input.autocomplete = 'off';
        line.append(prompt, input);
        wrap.append(out, line);
        body.appendChild(wrap);

        let cwd = 'C:/Users/KRS';
        const hist = [];
        let hi = -1;

        const write = (text, cls) => {
          const p = el('div', cls ? 'term-line ' + cls : 'term-line');
          p.textContent = text;
          out.appendChild(p);
          out.scrollTop = out.scrollHeight;
        };
        const psPath = p => String(p).replace(/\//g, '\\');
        const writeCmd = cmd => {
          const p = el('div', 'term-line');
          p.innerHTML = `<span class="cmd">PS ${psPath(cwd)}&gt;</span> `;
          p.appendChild(document.createTextNode(cmd));
          out.appendChild(p);
          out.scrollTop = out.scrollHeight;
        };

        write('KRS virtual pc · PowerShell 体验终端', 'ok');
        write('输入 help 查看可用命令。', '');
        prompt.innerHTML = `PS ${psPath(cwd)}&gt;`;

        const cmdMap = {
          help() {
            write('可用命令：', 'ok');
            write('  help            显示本帮助');
            write('  dir / ls        列出当前目录');
            write('  cd <路径>       切换目录（支持 ..）');
            write('  type / cat <文件>  查看文本文件');
            write('  echo <文本>     输出文本');
            write('  mkdir <名称>    新建文件夹');
            write('  del <名称>      删除文件/文件夹');
            write('  date            当前日期时间');
            write('  winver          系统版本');
            write('  neofetch        设备信息');
            write('  whoami / hostname   当前用户与主机名');
            write('  ipconfig        网络信息（模拟）');
            write('  ping <主机>     连通性测试（模拟）');
            write('  clear / cls     清屏');
            write('  exit            关闭窗口');
          },
          dir() {
            const items = FS.list(cwd);
            if (!items.length) return write('目录为空。');
            write(`    目录: ${cwd}`, '');
            write('');
            write('    类型        名称                 大小');
            items.forEach(n => {
              write(`    ${n.type === 'folder' ? 'd' : ' '}           ${n.name.padEnd(20, ' ')} ${n.type === 'folder' ? '' : fmtSize(n.size)}`);
            });
            write('');
            write(`    ${items.length} 个项目`, '');
          },
          ls() { cmdMap.dir(); },
          cd(args) {
            const target = args[0];
            if (!target) return write(cwd);
            if (target === '..') {
              const p = cwd.split('/');
              if (p.length > 1) cwd = p.slice(0, -1).join('/');
              prompt.innerHTML = `PS ${psPath(cwd)}&gt;`;
              return;
            }
            let p = target;
            if (!/^[A-Za-z]:/.test(target)) p = cwd + '/' + target;
            const n = FS.find(p);
            if (!n) return write(`找不到路径 "${target}"`, 'err');
            if (n.type !== 'folder') return write(`"${target}" 不是文件夹`, 'err');
            cwd = FS.normalize(p);
            prompt.innerHTML = `PS ${psPath(cwd)}&gt;`;
          },
          type(args) {
            const target = args[0];
            if (!target) return write('用法: type <文件名>', 'err');
            let p = target;
            if (!/^[A-Za-z]:/.test(target)) p = cwd + '/' + target;
            const c = FS.read(p);
            if (c == null) return write(`找不到文件 "${target}"`, 'err');
            write(c);
          },
          cat(args) { cmdMap.type(args); },
          echo(args) { write(args.join(' ').replace(/^["']|["']$/g, '')); },
          mkdir(args) {
            if (!args[0]) return write('用法: mkdir <名称>', 'err');
            FS.mkdir(cwd + '/' + args[0]) ? write('已创建文件夹 ' + args[0], 'ok') : write('创建失败', 'err');
          },
          del(args) {
            if (!args[0]) return write('用法: del <名称>', 'err');
            let p = args[0];
            if (!/^[A-Za-z]:/.test(args[0])) p = cwd + '/' + args[0];
            FS.remove(p) ? write('已删除 ' + args[0], 'ok') : write('找不到 ' + args[0], 'err');
          },
          date() { write(new Date().toLocaleString('zh-CN', { hour12: false })); },
          winver() {
            write('KRS virtual pc', 'ok');
            write('Windows 11 专业版 · 版本 24H2 · 内部版本 KRS.26100');
            write('界面体验环境，非真实 Windows 系统。');
          },
          neofetch() {
            const u = FS.usage();
            write('        KRS        OS      : KRS virtual pc / Windows 11 Pro (web)');
            write('      ＿＿＿       Kernel  : browser-js');
            write('     /  ●  ● \\     Shell   : krs-powershell 1.0');
            write('    |   ▽    |     CPU     : KRS Cloud vCPU @ 2.4GHz');
            write('     \\ ＿＿＿ /      Memory  : 8 GB');
            write('                  Storage : 128 GB cloud');
            write(`                  Files   : ${u.files} files / ${u.folders} folders`);
            write(`                  Used    : ${fmtSize(u.bytes)}`);
          },
          whoami() { write('krs\\KRS'); },
          hostname() { write('KRS-VPC'); },
          ipconfig() {
            write('以太网适配器 KRS-Net：', 'ok');
            write('   IPv4 : 10.24.8.16（模拟）');
            write('   网关 : 10.24.8.1');
            write('   DNS  : 1.1.1.1 / 8.8.8.8');
            write('   说明 : 本终端不产生真实网络请求。');
          },
          ping(args) {
            const host = args[0] || 'krs.local';
            write(`正在 Ping ${host} ...`, '');
            [12, 9, 14].forEach((ms, i) => write(`  来自 ${host} 的回复: 字节=32 时间=${ms}ms TTL=64`));
            write(`\n${host} 的 Ping 统计信息: 已发送 = 3，已接收 = 3，丢失 = 0 (0% 丢失)`);
          },
          cls() { out.innerHTML = ''; },
          clear() { cmdMap.cls(); },
          exit() { api.close(); }
        };

        function run(raw) {
          const cmd = raw.trim();
          if (!cmd) return;
          writeCmd(cmd);
          hist.push(cmd);
          hi = hist.length;
          const [name, ...args] = cmd.split(/\s+/);
          const fn = cmdMap[name.toLowerCase()];
          if (fn) {
            try { fn(args); } catch (e) { write('命令出错：' + e.message, 'err'); }
          } else {
            write(`"${name}" 不是可识别的命令。输入 help 查看。`, 'err');
          }
        }

        input.addEventListener('keydown', e => {
          if (e.key === 'Enter') { run(input.value); input.value = ''; }
          else if (e.key === 'ArrowUp') { if (hi > 0) input.value = hist[--hi] || ''; e.preventDefault(); }
          else if (e.key === 'ArrowDown') {
            if (hi < hist.length - 1) input.value = hist[++hi] || '';
            else { hi = hist.length; input.value = ''; }
            e.preventDefault();
          }
        });

        wrap.addEventListener('click', () => input.focus());
        setTimeout(() => input.focus(), 50);
      }
    };
  }

  /* =========================================================
     设置
     ========================================================= */
  function settings(opts) {
    return {
      title: '设置', icon: 'set', w: 900, h: 620,
      mount(body, api) {
        const wrap = el('div', 'app settings');
        const nav = el('div', 'set-nav');
        const content = el('div', 'set-body');
        wrap.append(nav, content);
        body.appendChild(wrap);

        const prefs = window.KRS_PREFS;
        const sections = [
          ['personal', 'theme', '个性化'],
          ['account', 'user', '账户'],
          ['system', 'pc', '系统'],
          ['apps', 'grid', '应用'],
          ['remote', 'link', '远程网关'],
          ['about', 'info', '关于']
        ];

        function navRender(active) {
          nav.innerHTML = sections.map(([k, ic, t]) =>
            `<button class="side-item ${k === active ? 'active' : ''}" data-sec="${k}"><span class="i">${SVG(ic,15)}</span>${t}</button>`
          ).join('');
        }

        function render(sec) {
          navRender(sec);
          const accent = prefs.accent;
          if (sec === 'personal') {
            const walls = window.KRS_WALLPAPERS;
            content.innerHTML = `
              <h2 class="set-h">个性化</h2>
              <p class="set-sub">外观设置会立即生效，并保存在本机。</p>
              <div class="set-card">
                <h4>壁纸</h4>
                <p>内置四套 SVG 壁纸，可随主题自动适配明暗。</p>
                <div class="swatches">
                  ${Object.entries(walls).map(([k, v]) => `
                    <button class="swatch ${prefs.wallpaper === k ? 'on' : ''}" data-wall="${k}" style="background-image:${v.preview}"><span></span></button>
                  `).join('')}
                </div>
              </div>
              <div class="set-card">
                <div class="toggle-row">
                  <div><b>深色模式</b><small>切换系统整体明暗外观</small></div>
                  <button class="switch ${prefs.theme === 'dark' ? 'on' : ''}" data-toggle="theme"></button>
                </div>
              </div>
              <div class="set-card">
                <h4>强调色</h4>
                <p>用于按钮、选中态与高亮。</p>
                <div class="swatches">
                  ${['#0a84ff', '#7b5bff', '#00a878', '#e8a33d', '#e2564a'].map(c => `
                    <button class="swatch ${accent.toLowerCase() === c ? 'on' : ''}" data-accent="${c}" style="background:${c}"><span></span></button>
                  `).join('')}
                </div>
              </div>`;
          } else if (sec === 'system') {
            const u = FS.usage();
            content.innerHTML = `
              <h2 class="set-h">系统</h2>
              <p class="set-sub">设备信息与存储概览。</p>
              <div class="set-card">
                <h4>设备规格</h4>
                <div class="spec-list">
                  <div class="spec"><b>设备名称</b><span>KRS-VPC</span></div>
                  <div class="spec"><b>系统版本</b><span>Windows 11 专业版 24H2</span></div>
                  <div class="spec"><b>内部版本</b><span>KRS.26100</span></div>
                  <div class="spec"><b>处理器</b><span>KRS Cloud vCPU × 4 @ 2.4GHz</span></div>
                  <div class="spec"><b>内存</b><span>8.00 GB</span></div>
                  <div class="spec"><b>存储</b><span>128 GB 云端 · 已用 ${fmtSize(u.bytes)}</span></div>
                  <div class="spec"><b>文件</b><span>${u.files} 个文件 / ${u.folders} 个文件夹</span></div>
                  <div class="spec"><b>图形</b><span>KRS WebGL Compositor</span></div>
                </div>
              </div>
              <div class="set-card">
                <h4>重置本机</h4>
                <p>清空虚拟文件系统与外观设置，恢复到初始状态。</p>
                <div style="margin-top:.8rem"><button class="btn btn-soft" data-act="reset">重置虚拟磁盘</button></div>
              </div>`;
          } else if (sec === 'apps') {
            content.innerHTML = `
              <h2 class="set-h">应用</h2>
              <p class="set-sub">当前预装的应用，全部离线运行。</p>
              <div class="set-card"><div class="spec-list">
                ${[['pc', '资源管理器', '文件浏览与管理'], ['note', '记事本', '纯文本编辑'],
                   ['term', '终端', 'PowerShell 模拟'], ['web', '浏览器', '书签与网关'],
                   ['set', '设置', '外观与系统'], ['info', '关于', '版本信息'],
                   ['link', '远程连接', '接入真实 Windows 11']]
                  .map(([ic, n, d]) => `<div class="spec"><b>${SVG(ic,15)} ${n}</b><span>${d}</span></div>`).join('')}
              </div></div>`;
          } else if (sec === 'remote') {
            content.innerHTML = `
              <h2 class="set-h">远程网关</h2>
              <p class="set-sub">把真实 Windows 11 主机的网页网关接进来。</p>
              <div class="set-card">
                <h4>网关地址</h4>
                <p>例如 Guacamole 的 <code>https://guac.example.com/#/client/...</code>，或任意可嵌入的远程桌面页面。</p>
                <div class="gw-form" style="margin-top:.9rem">
                  <input id="setGwUrl" placeholder="https://your-gateway.example.com" value="${prefs.gateway || ''}">
                  <button class="btn btn-primary" data-act="savegw">保存并打开</button>
                </div>
              </div>
              <div class="gw-note">
                Cloudflare Pages 只托管前端，无法执行 Windows 程序。真实算力需要一台常开的 Windows 11 主机 +
                Cloudflare Tunnel + Guacamole 网关，详见「远程连接」应用内的步骤。
              </div>`;
          } else if (sec === 'account') {
            const ACC = window.KRS_ACCOUNT;
            const u = ACC ? ACC.current() : null;
            const scopes = ACC ? ACC.allScopes() : [];
            const mine = u ? scopes.find(x => x.scope === u.uid) : null;
            const size = mine ? fmtSize(mine.bytes) : '—';
            const created = u && u.createdAt ? new Date(u.createdAt).toLocaleString('zh-CN') : '—';
            content.innerHTML = `
              <h2 class="set-h">账户</h2>
              <p class="set-sub">账号与虚拟磁盘都保存在本机浏览器，按账号隔离。</p>
              <div class="set-card">
                <h4>当前账号</h4>
                <div class="spec-list">
                  <div class="spec"><b>名称</b><span>${u ? u.name : '未登录'}</span></div>
                  <div class="spec"><b>类型</b><span>${u && u.guest ? '游客（不保存账号）' : '本机账号'}</span></div>
                  <div class="spec"><b>创建</b><span>${created}</span></div>
                  <div class="spec"><b>数据占用</b><span>${size}</span></div>
                </div>
                ${u && !u.guest ? `
                <div class="acc-row">
                  <input id="accName" placeholder="新的用户名" value="${u.name}">
                  <button class="btn btn-soft" data-act="acc-rename">改名</button>
                </div>
                <div class="acc-row">
                  <input id="accOld" type="password" placeholder="原密码" autocomplete="current-password">
                  <input id="accNew" type="password" placeholder="新密码（≥6 位）" autocomplete="new-password">
                  <button class="btn btn-soft" data-act="acc-pass">改密码</button>
                </div>` : ''}
              </div>
              <div class="set-card">
                <h4>备份与恢复</h4>
                <p>导出当前账号的虚拟磁盘与外观设置（JSON），可以换设备或换浏览器后导入。</p>
                <div class="acc-row">
                  <button class="btn btn-soft" data-act="acc-export">导出备份</button>
                  <button class="btn btn-soft" data-act="acc-import">导入备份</button>
                  <input type="file" id="accFile" accept="application/json,.json" hidden>
                </div>
              </div>
              <div class="set-card">
                <h4>切换与清理</h4>
                <p>切换账号会回到锁屏，本机文件不会被删除。</p>
                <div class="acc-row">
                  <button class="btn btn-soft" data-act="acc-switch">切换账号</button>
                  <button class="btn btn-danger" data-act="acc-wipe">清空本账号数据</button>
                  ${u && !u.guest ? '<button class="btn btn-danger" data-act="acc-delete">删除此账号</button>' : ''}
                </div>
              </div>`;

            const file = content.querySelector('#accFile');
            if (file) {
              file.addEventListener('change', () => {
                const f = file.files && file.files[0];
                if (!f) return;
                const fr = new FileReader();
                fr.onload = () => {
                  const r = ACC.importScope(u ? u.uid : null, String(fr.result || ''));
                  api.toast(r.ok ? '备份已导入，正在刷新…' : r.message);
                  if (r.ok) setTimeout(() => location.reload(), 600);
                };
                fr.readAsText(f);
              });
            }
          } else {
            content.innerHTML = `
              <h2 class="set-h">关于</h2>

              <p class="set-sub">KRS virtual pc</p>
              <div class="set-card">
                <div class="spec-list">
                  <div class="spec"><b>产品</b><span>KRS virtual pc</span></div>
                  <div class="spec"><b>版本</b><span>1.0.0 (build 2026.12)</span></div>
                  <div class="spec"><b>界面</b><span>Windows 11 专业版 · Fluent</span></div>
                  <div class="spec"><b>运行时</b><span>原生 HTML / CSS / JS</span></div>
                  <div class="spec"><b>托管</b><span>Cloudflare Pages（免费额度）</span></div>
                </div>
              </div>
              <p style="font-size:.74rem;opacity:.6;line-height:1.7">
                非微软官方产品。Windows 及相关名称为 Microsoft Corporation 的商标，本站仅用于界面体验与技术演示。
              </p>`;
          }
        }

        nav.addEventListener('click', e => {
          const b = e.target.closest('[data-sec]');
          if (b) render(b.dataset.sec);
        });

        content.addEventListener('click', e => {
          const t = e.target.closest('button');
          if (!t) return;
          if (t.dataset.wall) { window.KRS_setWallpaper(t.dataset.wall); render('personal'); }
          if (t.dataset.toggle === 'theme') { window.KRS_toggleTheme(); render('personal'); }
          if (t.dataset.accent) { window.KRS_setAccent(t.dataset.accent); render('personal'); }
          if (t.dataset.act === 'reset') {
            if (window.confirm('重置虚拟磁盘？所有虚拟文件将恢复初始状态。')) {
              FS.reset();
              api.toast('虚拟磁盘已重置');
            }
          }
          if (t.dataset.act === 'savegw') {
            const url = content.querySelector('#setGwUrl').value.trim();
            window.KRS_setGateway(url);
            if (url) window.KRS_openApp('gateway', { url });
          }
          if (t.dataset.act === 'acc-rename') {
            const ACC = window.KRS_ACCOUNT;
            const u = ACC.current();
            const r = ACC.rename(u.uid, content.querySelector('#accName').value);
            api.toast(r.ok ? '用户名已更新' : r.message);
            if (r.ok) render('account');
          }
          if (t.dataset.act === 'acc-pass') {
            const ACC = window.KRS_ACCOUNT;
            const u = ACC.current();
            ACC.changePassword(u.uid,
              content.querySelector('#accOld').value,
              content.querySelector('#accNew').value
            ).then(r => {
              api.toast(r.ok ? '密码已更新' : r.message);
              if (r.ok) render('account');
            });
          }
          if (t.dataset.act === 'acc-export') {
            const ACC = window.KRS_ACCOUNT;
            const u = ACC.current();
            const text = ACC.exportScope(u ? u.uid : null);
            const blob = new Blob([text], { type: 'application/json' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'krs-backup-' + (u ? u.name : 'guest') + '-' + new Date().toISOString().slice(0, 10) + '.json';
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 3000);
            api.toast('备份已导出');
          }
          if (t.dataset.act === 'acc-import') {
            const f = content.querySelector('#accFile');
            if (f) f.click();
          }
          if (t.dataset.act === 'acc-wipe') {
            if (window.confirm('清空当前账号的虚拟磁盘与外观设置？此操作不可撤销。')) {
              const ACC = window.KRS_ACCOUNT;
              const u = ACC.current();
              ACC.wipeScope(u ? u.uid : null);
              api.toast('已清空，正在刷新…');
              setTimeout(() => location.reload(), 500);
            }
          }
          if (t.dataset.act === 'acc-switch') {
            const ACC = window.KRS_ACCOUNT;
            ACC.logout();
            location.reload();
          }
          if (t.dataset.act === 'acc-delete') {
            if (window.confirm('删除此账号及其全部虚拟文件？此操作不可撤销。')) {
              const ACC = window.KRS_ACCOUNT;
              const u = ACC.current();
              ACC.removeAccount(u.uid);
              setTimeout(() => location.reload(), 400);
            }
          }
        });

        render((opts && opts.arg) || 'personal');
      }
    };
  }

  /* =========================================================
     浏览器
     ========================================================= */
  function browser(opts) {
    const sites = [
      ['KRS 官网', 'https://krs.local', '本机介绍与部署说明'],
      ['Cloudflare', 'https://dash.cloudflare.com', '域名、Pages、Tunnel 控制台'],
      ['GitHub', 'https://github.com', '开源项目与代码托管'],
      ['Bing', 'https://www.bing.com', '搜索与资料检索'],
      ['Guacamole', 'https://guacamole.apache.org', '开源远程桌面网关']
    ];
    return {
      title: 'KRS 浏览器', icon: 'web', w: 980, h: 640,
      mount(body, api) {
        const wrap = el('div', 'browser');
        const bar = el('div', 'toolbar');
        bar.innerHTML = `
          <button class="tb-action" data-b="back"><span class="i">←</span></button>
          <button class="tb-action" data-b="home"><span class="i">⌂</span></button>
          <div class="addr">krs://home</div>
          <button class="tb-action" data-b="remote"><span class="i">${SVG("link",14)}</span>远程网关</button>`;
        const bm = el('div', 'bw-bookmarks');
        bm.innerHTML = sites.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${SVG('link',13)} ${n}</a>`).join('');
        const page = el('div', 'bw-page');
        page.innerHTML = `
          <div class="bw-hero">
            <h2>KRS 浏览器</h2>
            <p>这是一个轻量书签页。受浏览器同源与 X-Frame-Options 限制，外部站点会在新标签页打开；
               内嵌远程桌面请使用「远程网关」。</p>
          </div>
          <div class="bw-links">
            ${sites.map(([n, u, d]) => `
              <a class="bw-link" href="${u}" target="_blank" rel="noopener"><b>${n}</b><small>${d}</small><small>${u}</small></a>
            `).join('')}
          </div>
          <div class="gw-note" style="margin-top:1.4rem">
            提示：需要连接真实 Windows 11 时，点击上方「远程网关」填入 Guacamole 地址，
            站点会以嵌入窗口打开该网关页面。
          </div>`;
        wrap.append(bar, bm, page);
        body.appendChild(wrap);

        bar.addEventListener('click', e => {
          const b = e.target.closest('[data-b]');
          if (!b) return;
          if (b.dataset.b === 'remote') window.KRS_openApp('gateway', {});
          if (b.dataset.b === 'home') { page.scrollTop = 0; }
          if (b.dataset.b === 'back') { page.scrollTop = 0; }
        });
      }
    };
  }

  /* =========================================================
     远程网关
     ========================================================= */
  function gateway(opts) {
    return {
      title: '远程连接 · 真实 Windows 11', icon: 'link', w: 960, h: 640,
      mount(body, api) {
        const wrap = el('div', 'app');
        const gw = el('div', 'gw');
        const saved = (window.KRS_PREFS.gateway || (opts && opts.url) || '').trim();
        gw.innerHTML = `
          <h2>连接到真实 Windows 11 主机</h2>
          <p>本页是界面层。要获得真实算力，需要一台常开主机 + 网页化远程桌面网关。填入网关地址后，
             会在下方嵌入该页面（能否嵌入取决于对方是否允许 iframe）。</p>
          <div class="gw-form">
            <input id="gwUrl" placeholder="https://guac.example.com/#/client/..." value="${saved.replace(/"/g, '&quot;')}">
            <button class="btn btn-primary" id="gwGo">连接</button>
            <button class="btn btn-soft" id="gwWin">新窗口打开</button>
          </div>
          <div class="gw-frame" id="gwFrame" style="flex:1;min-height:280px;border-radius:10px;overflow:hidden;border:1px solid rgba(255,255,255,.12);background:rgba(0,0,0,.25);display:grid;place-items:center">
            <span style="opacity:.55;font-size:.8rem">尚未连接</span>
          </div>
          <div class="gw-note">
            <b>自建步骤（全程免费额度）：</b><br>
            1. 在 Windows 11 专业版上启用「远程桌面」，仅允许局域网/隧道访问；<br>
            2. 安装 Apache Guacamole（Docker 一条命令）作为网页 RDP 网关；<br>
            3. 用 <code>cloudflared tunnel</code> 把 Guacamole 暴露到你的域名，无需开放公网端口；<br>
            4. 在 Cloudflare Access 上为网关加邮箱/OTP 登录策略；<br>
            5. 回到这里填入网关地址即可。
          </div>
          <div class="gw-code"># 示例：Cloudflare Tunnel
cloudflared tunnel create krs-rdp
cloudflared tunnel route dns krs-rdp rdp.your-domain.com
cloudflared tunnel run --url http://127.0.0.1:8080 krs-rdp</div>`;
        wrap.appendChild(gw);
        body.appendChild(wrap);

        const frame = gw.querySelector('#gwFrame');
        const input = gw.querySelector('#gwUrl');

        function connect() {
          const url = input.value.trim();
          if (!url) return;
          window.KRS_setGateway(url);
          frame.innerHTML = '';
          const ifr = document.createElement('iframe');
          ifr.src = url;
          ifr.style.cssText = 'width:100%;height:100%;border:0;min-height:280px';
          ifr.setAttribute('allow', 'clipboard-read; clipboard-write; fullscreen');
          frame.appendChild(ifr);
          api.toast('正在连接网关…');
        }

        gw.querySelector('#gwGo').addEventListener('click', connect);
        gw.querySelector('#gwWin').addEventListener('click', () => {
          const url = input.value.trim();
          if (url) window.open(url, '_blank', 'noopener');
        });
        input.addEventListener('keydown', e => { if (e.key === 'Enter') connect(); });

        if (saved) connect();
      }
    };
  }

  /* =========================================================
     关于
     ========================================================= */
  function about() {
    return {
      title: '关于 KRS virtual pc', icon: 'info', w: 620, h: 560,
      mount(body) {
        const wrap = el('div', 'about-app');
        const u = FS.usage();
        wrap.innerHTML = `
          <div class="about-logo">
            <span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
            <div><b>KRS virtual pc</b><small>Windows 11 专业版 · 界面体验环境</small></div>
          </div>
          <div class="about-badges">
            <span class="badge">v1.0.0</span><span class="badge">build 2026.12</span>
            <span class="badge">零依赖</span><span class="badge">Cloudflare Pages</span>
          </div>
          <h3>这是什么</h3>
          <p>一套运行在浏览器里的桌面环境：Fluent 窗口系统、虚拟文件系统、记事本、终端与设置。
             所有数据保存在本机 localStorage，不上传服务器。</p>
          <h3>它不是什么</h3>
          <p>它不是真正的 Windows 11 虚拟机。浏览器与 Cloudflare 边缘网络无法执行 Windows 二进制，
             真实算力需要通过远程桌面网关接入你自己的主机。</p>
          <h3>本机状态</h3>
          <p>虚拟磁盘：128 GB · 已用 ${fmtSize(u.bytes)}<br>
             文件 ${u.files} 个 / 文件夹 ${u.folders} 个<br>
             用户：krs\\KRS · 主机名 KRS-VPC</p>
          <h3>声明</h3>
          <p>非微软官方产品。Windows 及相关名称为 Microsoft Corporation 的商标，
             本站仅用于界面体验与技术演示，不含任何微软授权组件。</p>`;
        body.appendChild(wrap);
      }
    };
  }

  /* =========================================================
     回收站
     ========================================================= */
  function recycle() {
    return {
      title: '回收站', icon: 'bin', w: 720, h: 480,
      mount(body) {
        const wrap = el('div', 'app');
        const tb = el('div', 'toolbar');
        tb.innerHTML = `<span style="font-size:.74rem;opacity:.6;padding:.3rem .4rem">回收站为空</span>`;
        const empty = el('div', 'empty',
          '<span style="font-size:2.4rem">${SVG("bin",40)}</span><span>回收站里没有项目</span><span style="font-size:.72rem;opacity:.7">删除的文件会先进入这里（演示环境直接删除）</span>');
        wrap.append(tb, empty);
        body.appendChild(wrap);
      }
    };
  }

  window.KRS_APPS = { explorer, notepad, terminal, settings, browser, gateway, about, recycle };
})();
