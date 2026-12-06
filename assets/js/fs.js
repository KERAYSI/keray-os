/* ============================================================
   KRS virtual pc — 虚拟文件系统
   数据存 localStorage，结构为普通对象树
   ============================================================ */

(function () {
  const KEY = 'krs.fs.v1::' + (window.KRS_SCOPE || 'guest');
  const C = 'C:';

  const now = () => Date.now();

  function folder(name, children) {
    return { type: 'folder', name: name, mtime: now(), children: children || [] };
  }
  function file(name, content, kind) {
    return { type: 'file', name: name, content: content || '', kind: kind || 'txt', mtime: now(), size: (content || '').length };
  }

  function seed() {
    return folder(C, [
      folder('Users', [
        folder('KRS', [
          folder('Desktop', [
            file('欢迎使用 KRS.txt',
              '欢迎来到 KRS virtual pc。\n\n' +
              '这是一台运行在浏览器里的演示桌面，你的文件会保存在本地浏览器中。\n' +
              '可以试试：\n' +
              '  · 双击「此电脑」浏览文件\n' +
              '  · 打开「记事本」新建并保存文件\n' +
              '  · 在「终端」输入 help 查看命令\n' +
              '  · 在「设置」里更换壁纸和主题\n\n' +
              '—— KRS 团队', 'txt'),
            file('待办.md', '# 今日待办\n\n- [x] 启动 KRS virtual pc\n- [ ] 整理文档\n- [ ] 配置远程网关\n', 'md')
          ]),
          folder('Documents', [
            file('KRS 使用说明.md',
              '# KRS 使用说明\n\n## 文件位置\n桌面、文档、下载、图片四个位置均为虚拟目录。\n\n## 数据保存\n所有改动写入浏览器 localStorage，清空站点数据会一并清除。\n\n## 远程接入\n在「浏览器 → 远程网关」填入你自己的 Guacamole 地址，即可连接真实 Windows 11 主机。', 'md'),
            file('系统版本.txt', 'KRS virtual pc\nWindows 11 专业版（界面体验环境）\n版本 24H2 · 内部版本 KRS.26100\n', 'txt')
          ]),
          folder('Downloads', [
            file('示例下载.txt', '这里演示下载目录。真实下载能力取决于宿主浏览器策略。', 'txt')
          ]),
          folder('Pictures', [
            file('壁纸说明.txt', '壁纸由内置 SVG 生成，不依赖外部图片资源。', 'txt')
          ])
        ])
      ]),
      folder('Program Files', [
        folder('KRS', [ file('readme.txt', 'KRS virtual pc 应用目录（演示）', 'txt') ])
      ]),
      folder('Windows', [
        folder('System32', [ file('winver.txt', 'KRS virtual pc · Windows 11 专业版 24H2', 'txt') ])
      ])
    ]);
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) throw 0;
      const data = JSON.parse(raw);
      if (!data || data.type !== 'folder') throw 0;
      return data;
    } catch (e) {
      const s = seed();
      save(s);
      return s;
    }
  }

  let root = null;
  function ensure() { if (!root) root = load(); return root; }

  function save(tree) {
    root = tree || root;
    try { localStorage.setItem(KEY, JSON.stringify(root)); } catch (e) { /* 配额满时忽略 */ }
  }

  function parts(path) {
    return String(path || C)
      .replace(/\\/g, '/')
      .replace(/^\/+|\/+$/g, '')
      .split('/')
      .filter(Boolean);
  }

  function normalize(path) {
    const p = parts(path);
    if (!p.length) return C;
    if (/^c:$/i.test(p[0])) p[0] = C;
    else p.unshift(C);
    return p.join('/');
  }

  function find(path, tree) {
    const p = parts(normalize(path));
    let node = tree || ensure();
    if (p[0] !== C) return null;
    for (let i = 1; i < p.length; i++) {
      if (!node || node.type !== 'folder') return null;
      const next = node.children.find(c => c.name.toLowerCase() === p[i].toLowerCase());
      if (!next) return null;
      node = next;
    }
    return node;
  }

  function parentOf(path) {
    const np = parts(normalize(path));
    const parentPath = np.slice(0, -1).join('/');
    const name = np[np.length - 1];
    const parent = find(parentPath);
    return { parent, name, parentPath };
  }

  function list(path) {
    const n = find(path);
    if (!n || n.type !== 'folder') return [];
    return n.children.slice().sort((a, b) => {
      if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
      return a.name.localeCompare(b.name, 'zh-Hans-CN');
    });
  }

  function stat(path) {
    const n = find(path);
    if (!n) return null;
    return { name: n.name, type: n.type, size: n.size || 0, mtime: n.mtime };
  }

  function read(path) {
    const n = find(path);
    if (!n || n.type !== 'file') return null;
    return n.content || '';
  }

  function write(path, content, kind) {
    const n = find(path);
    if (n && n.type === 'file') {
      n.content = content;
      n.size = String(content).length;
      n.mtime = now();
      if (kind) n.kind = kind;
      save();
      return true;
    }
    const { parent, name } = parentOf(path);
    if (!parent || parent.type !== 'folder') return false;
    parent.children.push(file(name, content, kind));
    save();
    return true;
  }

  function mkdir(path) {
    if (find(path)) return false;
    const { parent, name } = parentOf(path);
    if (!parent || parent.type !== 'folder') return false;
    parent.children.push(folder(name, []));
    save();
    return true;
  }

  function remove(path) {
    const { parent, name } = parentOf(path);
    if (!parent || parent.type !== 'folder') return false;
    const idx = parent.children.findIndex(c => c.name.toLowerCase() === name.toLowerCase());
    if (idx < 0) return false;
    parent.children.splice(idx, 1);
    save();
    return true;
  }

  function rename(path, newName) {
    const n = find(path);
    if (!n || !newName) return false;
    n.name = newName;
    n.mtime = now();
    save();
    return true;
  }

  function uniqueName(parentPath, base, ext) {
    const names = new Set(list(parentPath).map(x => x.name.toLowerCase()));
    let i = 1, name = base + (ext || '');
    while (names.has(name.toLowerCase())) name = base + ' (' + (++i) + ')' + (ext || '');
    return name;
  }

  function reset() {
    const fresh = seed();
    save(fresh);
    return fresh;
  }

  function usage() {
    let files = 0, folders = 0, bytes = 0;
    (function walk(n) {
      if (!n) return;
      if (n.type === 'file') { files++; bytes += n.size || 0; }
      else { folders++; (n.children || []).forEach(walk); }
    })(ensure());
    return { files, folders, bytes };
  }

  window.KRS_FS = {
    ROOT: C,
    normalize, find, list, stat, read, write, mkdir, remove, rename,
    uniqueName, reset, usage, save, seed
  };
})();
