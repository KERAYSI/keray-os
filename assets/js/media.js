/* ============================================================
   Keray OS — 图片 / 视频工坊 + 导出中心
   ============================================================ */
(function () {
  'use strict';
  const toast = (m) => (window.KRS_toast ? window.KRS_toast(m) : null);
  const FS = () => window.KRS_FS;
  const PIC = 'C:/Users/Keray/Pictures';

  const CSS = `
.km { height:100%; width:100%; flex:1 1 auto; min-width:0; display:flex; flex-direction:column; background:#0f131c; color:#e8eefb; font-size:13px; }
.km-bar { display:flex; align-items:center; gap:6px; padding:7px 9px; border-bottom:1px solid rgba(255,255,255,.08); overflow-x:auto; }
.km-btn { border:1px solid rgba(255,255,255,.14); background:rgba(255,255,255,.07); color:#dfe7f7; border-radius:9px; padding:8px 11px; font-size:12.5px; cursor:pointer; white-space:nowrap; }
.km-btn:active { background:rgba(255,255,255,.16); }
.km-btn.pri { background:#2f6bff; border-color:#2f6bff; color:#fff; }
.km-stage { flex:1; min-height:0; display:flex; align-items:center; justify-content:center; padding:12px; overflow:auto; background:
  linear-gradient(45deg,#151a24 25%,transparent 25%) 0 0/18px 18px, linear-gradient(45deg,transparent 75%,#151a24 75%) 0 0/18px 18px,
  linear-gradient(45deg,transparent 75%,#151a24 75%) 9px -9px/18px 18px, linear-gradient(45deg,#151a24 25%,#11151d 25%) 9px -9px/18px 18px; }
.km-stage canvas { max-width:100%; max-height:100%; border-radius:8px; box-shadow:0 10px 40px rgba(0,0,0,.5); }
.km-empty { color:#8b9ab5; text-align:center; padding:30px; }
.km-ctrl { padding:8px 10px; border-top:1px solid rgba(255,255,255,.08); display:flex; gap:12px; flex-wrap:wrap; align-items:center; overflow-x:auto; }
.km-ctrl label { display:flex; align-items:center; gap:5px; font-size:11.5px; color:#9fb0cc; white-space:nowrap; }
.km-ctrl input[type=range] { width:96px; accent-color:#2f6bff; }
.km-ctrl input[type=text] { background:rgba(255,255,255,.06); border:1px solid rgba(255,255,255,.12); color:#fff; border-radius:7px; padding:6px 8px; font-size:12px; width:120px; }
.km-video { max-width:100%; max-height:100%; border-radius:8px; }
.km-note { color:#8091ad; font-size:11.5px; padding:6px 10px; }
.km-list { flex:1; overflow:auto; padding:8px 10px; }
.km-row { display:flex; align-items:center; gap:8px; padding:9px 10px; border-radius:9px; background:rgba(255,255,255,.05); margin-bottom:6px; }
.km-row b { font-weight:500; font-size:12.5px; }
.km-row small { color:#8fa0c0; margin-left:auto; font-size:11.5px; }
.km-row .x { border:0; background:#2f6bff; color:#fff; border-radius:7px; padding:6px 9px; font-size:11.5px; cursor:pointer; }
.km-status { padding:5px 10px; color:#8b9ab5; font-size:11.5px; border-top:1px solid rgba(255,255,255,.08); }
@media (max-width:700px){ .km-ctrl input[type=range]{width:72px} }
`;

  /* ================= 图片工坊 ================= */
  function PhotoApp() {
    return {
      title: '图片工坊', icon: 'image', w: 900, h: 640,
      mount: function (body) {
        body.innerHTML = '<style>' + CSS + '</style><div class="km">' +
          '<div class="km-bar"><button class="km-btn" id="open">📂 打开图片</button>' +
          '<button class="km-btn" id="pick">从系统选择</button>' +
          '<button class="km-btn" id="rot">⟳ 旋转</button>' +
          '<button class="km-btn" id="flip">⇋ 翻转</button>' +
          '<span style="flex:1"></span>' +
          '<button class="km-btn pri" id="save">导出 PNG</button></div>' +
          '<div class="km-stage" id="stage"><div class="km-empty">选择一张图片开始编辑<br><small>支持 JPG / PNG / WebP · 全部在本机处理，不上传</small></div></div>' +
          '<div class="km-ctrl" id="ctrl" hidden>' +
          '<label>亮度 <input type="range" id="brightness" min="20" max="200" value="100"></label>' +
          '<label>对比 <input type="range" id="contrast" min="20" max="200" value="100"></label>' +
          '<label>饱和 <input type="range" id="saturate" min="0" max="200" value="100"></label>' +
          '<label>模糊 <input type="range" id="blur" min="0" max="12" value="0"></label>' +
          '<label>灰阶 <input type="range" id="grayscale" min="0" max="100" value="0"></label>' +
          '<label>复古 <input type="range" id="sepia" min="0" max="100" value="0"></label>' +
          '<label>裁剪 <select id="crop" class="km-btn" style="padding:6px 8px"><option value="free">保持原图</option><option value="1">正方形 1:1</option><option value="43">4:3</option><option value="169">16:9</option></select></label>' +
          '<label>水印 <input type="text" id="water" placeholder="输入水印文字"></label>' +
          '<button class="km-btn" id="reset">重置</button>' +
          '<button class="km-btn" id="tofs">存入图片目录</button>' +
          '</div>' +
          '<div class="km-status" id="st">未打开图片</div></div>';

        const stage = body.querySelector('#stage');
        const ctrl = body.querySelector('#ctrl');
        const st = body.querySelector('#st');
        const fileIn = document.createElement('input');
        fileIn.type = 'file'; fileIn.accept = 'image/*'; fileIn.style.display = 'none';
        body.appendChild(fileIn);

        let img = null, rot = 0, flipH = false, crop = 'free';
        const filters = { brightness: 100, contrast: 100, saturate: 100, blur: 0, grayscale: 0, sepia: 0 };

        function loadSrc(src, name) {
          const im = new Image();
          im.onload = function () {
            img = im; rot = 0; flipH = false; crop = 'free';
            body.querySelector('#crop').value = 'free';
            ctrl.hidden = false;
            draw();
            st.textContent = name + ' · ' + im.naturalWidth + '×' + im.naturalHeight + ' · 全部在本机处理';
          };
          im.onerror = function () { toast('图片无法读取'); };
          im.src = src;
        }

        function filterStr() {
          return 'brightness(' + filters.brightness + '%) contrast(' + filters.contrast + '%) saturate(' + filters.saturate + '%) blur(' + filters.blur + 'px) grayscale(' + filters.grayscale + '%) sepia(' + filters.sepia + '%)';
        }

        function draw() {
          if (!img) return;
          const c = document.createElement('canvas');
          const ctx = c.getContext('2d');

          let sw = img.naturalWidth, sh = img.naturalHeight, sx = 0, sy = 0;
          if (crop === '1') {
            const s = Math.min(sw, sh); sx = (sw - s) / 2; sy = (sh - s) / 2; sw = sh = s;
          } else if (crop === '43') {
            const h = Math.min(sh, sw * 3 / 4); const w = h * 4 / 3; sx = (sw - w) / 2; sy = (sh - h) / 2; sw = w; sh = h;
          } else if (crop === '169') {
            const w = Math.min(sw, sh * 16 / 9); const h = w * 9 / 16; sx = (sw - w) / 2; sy = (sh - h) / 2; sw = w; sh = h;
          }

          const rotated = rot % 180 !== 0;
          c.width = Math.round(rotated ? sw : sw);
          c.height = Math.round(rotated ? sh : sh);
          if (rotated) { c.width = Math.round(sw); c.height = Math.round(sh); }

          // 统一按比例缩放到最长边 1600，避免手机上内存爆
          const maxSide = 1600;
          let tw = Math.round(sw), th = Math.round(sh);
          if (Math.max(tw, th) > maxSide) { const k = maxSide / Math.max(tw, th); tw = Math.round(tw * k); th = Math.round(th * k); }
          const outW = rotated ? th : tw, outH = rotated ? tw : th;
          const cv = c;
          cv.width = outW; cv.height = outH;
          const g = cv.getContext('2d');
          g.save();
          g.filter = filterStr();
          g.translate(outW / 2, outH / 2);
          g.rotate(rot * Math.PI / 180);
          g.scale(flipH ? -1 : 1, 1);
          g.drawImage(img, sx, sy, sw, sh, -tw / 2, -th / 2, tw, th);
          g.restore();

          const water = body.querySelector('#water').value.trim();
          if (water) {
            g.save();
            g.font = '600 ' + Math.max(14, Math.round(outW / 26)) + 'px "Microsoft YaHei",system-ui,sans-serif';
            g.fillStyle = 'rgba(255,255,255,.92)';
            g.shadowColor = 'rgba(0,0,0,.55)';
            g.shadowBlur = 8;
            g.textAlign = 'right';
            g.fillText(water, outW - outW / 40, outH - outH / 28);
            g.restore();
          }

          cv.className = 'km-canvas';
          stage.innerHTML = '';
          stage.appendChild(cv);
          body.__canvas = cv;
        }

        body.querySelector('#open').onclick = function () { fileIn.click(); };
        fileIn.onchange = function (e) {
          const f = e.target.files && e.target.files[0];
          if (!f) return;
          const url = URL.createObjectURL(f);
          loadSrc(url, f.name);
        };

        body.querySelector('#pick').onclick = function () {
          const files = FS().list(PIC).filter(function (x) { return x.type === 'file'; });
          if (!files.length) return toast('图片目录里只有说明文件，先打开本地图片吧');
          const name = prompt('输入文件名：\n' + files.map(function (f) { return f.name; }).join('、'), files[0].name);
          if (!name) return;
          const f = files.find(function (x) { return x.name === name; });
          if (!f) return toast('没有这个文件');
          if (/^data:image/.test(f.content || '')) loadSrc(f.content, f.name);
          else toast('这个文件不是图片数据');
        };

        body.querySelector('#rot').onclick = function () { rot = (rot + 90) % 360; draw(); };
        body.querySelector('#flip').onclick = function () { flipH = !flipH; draw(); };
        body.querySelector('#reset').onclick = function () {
          Object.keys(filters).forEach(function (k) { filters[k] = k === 'blur' || k === 'grayscale' || k === 'sepia' ? 0 : 100; });
          body.querySelectorAll('.km-ctrl input[type=range]').forEach(function (r) { r.value = filters[r.id]; });
          rot = 0; flipH = false; crop = 'free'; body.querySelector('#crop').value = 'free';
          body.querySelector('#water').value = '';
          draw();
        };

        ['brightness', 'contrast', 'saturate', 'blur', 'grayscale', 'sepia'].forEach(function (id) {
          body.querySelector('#' + id).addEventListener('input', function (e) {
            filters[id] = +e.target.value;
            draw();
          });
        });
        body.querySelector('#crop').addEventListener('change', function (e) { crop = e.target.value; draw(); });
        body.querySelector('#water').addEventListener('input', function () { draw(); });

        function exportBlob(type, quality) {
          const cv = body.__canvas;
          if (!cv) return;
          cv.toBlob(function (blob) {
            if (!blob) return toast('导出失败');
            KerayExport.saveBlob(blob, 'keray-image-' + Date.now() + '.' + (type === 'image/jpeg' ? 'jpg' : 'png'));
            toast('已导出到设备下载目录');
          }, type || 'image/png', quality || 0.92);
        }

        body.querySelector('#save').onclick = function () {
          exportBlob('image/png');
        };

        body.querySelector('#tofs').onclick = function () {
          const cv = body.__canvas;
          if (!cv) return toast('先打开一张图片');
          const data = cv.toDataURL('image/jpeg', 0.88);
          const name = FS().uniqueName(PIC, '编辑图片', '.jpg');
          const ok = FS().write(PIC + '/' + name, data, 'jpg');
          toast(ok ? '已存入 图片/' + name : '写入失败');
        };
      }
    };
  }

  /* ================= 视频工坊 ================= */
  function VideoApp() {
    return {
      title: '视频工坊', icon: 'film', w: 900, h: 640,
      mount: function (body) {
        body.innerHTML = '<style>' + CSS + '</style><div class="km">' +
          '<div class="km-bar"><button class="km-btn" id="open">📂 打开视频</button>' +
          '<button class="km-btn" id="snap">截图当前帧</button>' +
          '<span style="flex:1"></span>' +
          '<button class="km-btn pri" id="clip">导出片段 WebM</button></div>' +
          '<div class="km-stage" id="stage"><div class="km-empty">选择本地视频文件<br><small>本机解码，不上传；导出片段需要在浏览器支持 MediaRecorder</small></div></div>' +
          '<div class="km-ctrl" id="ctrl" hidden>' +
          '<label>起点 <input type="range" id="a" min="0" max="100" value="0"></label>' +
          '<label>终点 <input type="range" id="b" min="0" max="100" value="100"></label>' +
          '<span id="range" class="km-note" style="padding:0"></span>' +
          '<span style="flex:1"></span>' +
          '<button class="km-btn" id="play">▶ 播放</button>' +
          '<button class="km-btn" id="pause">⏸ 暂停</button></div>' +
          '<div class="km-status" id="st">未打开视频</div></div>';

        const stage = body.querySelector('#stage');
        const ctrl = body.querySelector('#ctrl');
        const st = body.querySelector('#st');
        const fileIn = document.createElement('input');
        fileIn.type = 'file'; fileIn.accept = 'video/*'; fileIn.style.display = 'none';
        body.appendChild(fileIn);
        let video = null, url = null;

        fileIn.onchange = function (e) {
          const f = e.target.files && e.target.files[0];
          if (!f) return;
          if (url) URL.revokeObjectURL(url);
          url = URL.createObjectURL(f);
          video = document.createElement('video');
          video.src = url; video.controls = true; video.playsInline = true; video.className = 'km-video';
          video.preload = 'metadata';
          video.onloadedmetadata = function () {
            ctrl.hidden = false;
            body.querySelector('#a').max = video.duration;
            body.querySelector('#b').max = video.duration;
            body.querySelector('#a').value = 0;
            body.querySelector('#b').value = video.duration;
            updRange();
            st.textContent = f.name + ' · ' + Math.round(video.duration) + ' 秒 · ' + video.videoWidth + '×' + video.videoHeight;
          };
          video.onerror = function () { st.textContent = '这个格式浏览器无法解码'; };
          stage.innerHTML = '';
          stage.appendChild(video);
        };

        function updRange() {
          const a = +body.querySelector('#a').value, b = +body.querySelector('#b').value;
          body.querySelector('#range').textContent = a.toFixed(1) + 's → ' + b.toFixed(1) + 's';
        }
        body.querySelector('#a').addEventListener('input', updRange);
        body.querySelector('#b').addEventListener('input', updRange);

        body.querySelector('#open').onclick = function () { fileIn.click(); };
        body.querySelector('#play').onclick = function () { if (video) video.play(); };
        body.querySelector('#pause').onclick = function () { if (video) video.pause(); };

        body.querySelector('#snap').onclick = function () {
          if (!video) return toast('先打开视频');
          const c = document.createElement('canvas');
          c.width = video.videoWidth || 720; c.height = video.videoHeight || 405;
          c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
          c.toBlob(function (b) {
            KerayExport.saveBlob(b, 'keray-frame-' + Date.now() + '.png');
            toast('已截取当前帧并下载');
          }, 'image/png');
        };

        body.querySelector('#clip').onclick = function () {
          if (!video) return toast('先打开视频');
          if (!window.MediaRecorder) return toast('当前浏览器不支持 MediaRecorder，可用「截图当前帧」');
          const a = +body.querySelector('#a').value, b = +body.querySelector('#b').value;
          if (b - a < 0.5) return toast('片段太短');
          const c = document.createElement('canvas');
          c.width = video.videoWidth || 720; c.height = video.videoHeight || 405;
          const g = c.getContext('2d');
          const fps = 25;
          const stream = c.captureStream(fps);
          let rec;
          try {
            const opts = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? { mimeType: 'video/webm;codecs=vp9' } : {};
            rec = new MediaRecorder(stream, opts);
          } catch (e) { return toast('录制器创建失败：' + e.message); }

          const chunks = [];
          rec.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
          rec.onstop = function () {
            const blob = new Blob(chunks, { type: 'video/webm' });
            KerayExport.saveBlob(blob, 'keray-clip-' + Date.now() + '.webm');
            toast('片段已导出（' + (blob.size / 1048576).toFixed(1) + ' MB）');
          };

          video.pause();
          video.currentTime = a;
          video.muted = true;
          const draw = function () {
            if (video.ended || video.currentTime >= b) {
              cancelAnimationFrame(raf); rec.stop(); video.muted = false; return;
            }
            g.drawImage(video, 0, 0, c.width, c.height);
            raf = requestAnimationFrame(draw);
          };
          let raf = 0;
          video.play().then(function () {
            rec.start(1000);
            st.textContent = '正在录制片段…请勿关闭窗口';
            draw();
            setTimeout(function () { if (rec.state === 'recording') { rec.stop(); } }, (b - a) * 1000 + 800);
          }).catch(function (e) { toast('无法播放：' + e.message); });
        };
      }
    };
  }

  /* ================= 导出中心 ================= */
  function ExportCenter() {
    return {
      title: '导出中心', icon: 'download', w: 620, h: 560,
      mount: function (body) {
        body.innerHTML = '<style>' + CSS + '</style><div class="km">' +
          '<div class="km-bar"><b style="font-size:13.5px">文件导出</b><span style="flex:1"></span>' +
          '<button class="km-btn" id="zipall">打包全部为 ZIP</button>' +
          '<button class="km-btn" id="refresh">刷新</button></div>' +
          '<div class="km-list" id="list"></div>' +
          '<div class="km-note">导出的文件会进入设备的「下载」目录；Keray 虚拟磁盘本身仍在浏览器里。</div></div>';

        const listEl = body.querySelector('#list');
        const ROOT = 'C:';

        function walk(path, out) {
          FS().list(path).forEach(function (n) {
            const p = path + '/' + n.name;
            if (n.type === 'folder') { out.push({ type: 'folder', path: p, name: n.name }); walk(p, out); }
            else out.push({ type: 'file', path: p, name: n.name, kind: n.kind, size: n.size });
          });
          return out;
        }

        function render() {
          const all = walk(ROOT, []);
          listEl.innerHTML = all.length ? all.map(function (n) {
            if (n.type === 'folder') return '<div class="km-row" style="opacity:.55"><b>📁 ' + n.name + '</b></div>';
            return '<div class="km-row"><b>📄 ' + n.name + '</b><small>' + (n.size || 0) + ' B</small><button class="x" data-p="' + n.path + '" data-k="' + (n.kind || 'txt') + '" data-n="' + n.name + '">下载</button></div>';
          }).join('') : '<div class="km-empty">虚拟磁盘是空的</div>';
        }
        render();

        listEl.addEventListener('click', function (e) {
          const b = e.target.closest('button[data-p]');
          if (!b) return;
          const content = FS().read(b.dataset.p);
          if (content == null) return toast('读取失败');
          const isData = /^data:/.test(content);
          if (isData) {
            const blob = dataUrlToBlob(content);
            KerayExport.saveBlob(blob, b.dataset.n);
          } else {
            KerayExport.saveBlob(new Blob([content], { type: 'text/plain;charset=utf-8' }), b.dataset.n.replace(/\.[^.]+$/, '') + '.txt');
          }
          toast('已开始下载 ' + b.dataset.n);
        });

        function dataUrlToBlob(u) {
          const parts = u.split(',');
          const mime = /data:([^;]+)/.exec(parts[0]);
          const bin = atob(parts[1]);
          const arr = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          return new Blob([arr], { type: (mime && mime[1]) || 'application/octet-stream' });
        }

        body.querySelector('#refresh').onclick = render;
        body.querySelector('#zipall').onclick = function () {
          const files = [];
          (function walk2(path) {
            FS().list(path).forEach(function (n) {
              const p = path + '/' + n.name;
              if (n.type === 'folder') walk2(p);
              else {
                const c = FS().read(p) || '';
                const name = p.replace(/^C:\//, '').replace(/\//g, '_');
                files.push({ name: name, data: c });
              }
            });
          })(ROOT);
          if (!files.length) return toast('没有可打包的文件');
          const bytes = KerayExport.zip(files);
          KerayExport.saveBytes(bytes, 'keray-files-' + Date.now() + '.zip', 'application/zip');
          toast('已打包 ' + files.length + ' 个文件');
        };
      }
    };
  }

  window.KRS_APPS = window.KRS_APPS || {};
  Object.assign(window.KRS_APPS, { photo: PhotoApp, video: VideoApp, export: ExportCenter });
})();
