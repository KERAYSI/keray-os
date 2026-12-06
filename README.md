# Keray OS

一个跑在浏览器里的自研触屏桌面系统：**纯静态、零依赖、零构建、零托管费用**，可直接部署到 GitHub Pages 或 Cloudflare Pages。

- 落地页：`index.html`
- 桌面环境：`desktop.html`（锁屏 / 登录 / 桌面 / 开始菜单 / 任务栏 / 窗口 / 内置应用）
- 系统标注：`Keray OS 1.0 · Build 2026.12`，内部版本 `KERAY.2026.12`，设备名 `KERAY-PC`
- 用户协议：`legal/terms.html`；隐私说明：`legal/privacy.html`

> Keray OS 是自研界面系统，不模拟也不冒充任何商业操作系统，与 Microsoft、Apple 等公司无隶属、无授权、无关联。本站不提供真实算力与云端存储，所有文件只存在你本机浏览器的存储里。

## 它现在能做什么

| 能力 | 说明 |
| --- | --- |
| 自研桌面 | 自己的窗口模型（拖动 / 最大化 / 缩放 / 任务栏 / 开始菜单 / 右键菜单），不依赖任何第三方 UI 库 |
| 纯触屏操作 | 移除虚拟鼠标层，手指直接点、拖、长按；补一块自带键盘（`assets/js/touch.js`），横屏时不遮挡编辑区 |
| Keray Office | 文档 / 表格 / 演示三合一：文档为 A4 排版编辑，表格支持 `=A1+B1`、`=SUM(A1:A5)` 等公式，演示为 16:9 画布直接编辑文字 |
| 真格式导出 | 自写 ZIP + 最小 OOXML，导出 `.docx` / `.xlsx` / `.pptx`（表格公式带上 `f` 与计算结果 `v`） |
| 图片工坊 | 滤镜、旋转翻转、1:1 / 4:3 / 16:9 裁剪、水印、缩放，导出 PNG / JPEG |
| 视频工坊 | 打开本地视频、截当前帧 PNG、按区间用 `MediaRecorder` 导出 WebM 片段 |
| 导出中心 | 遍历虚拟磁盘逐文件下载，或整体打包 ZIP |
| 计算器 | 表达式解析（含括号、乘方、sqrt、%、π），20 条历史 |
| 闹钟 | 多组时间与标签，到点响铃 + 通知 |
| 日历 | 月视图、公历节日与 2026–2032 农历节日、当天任务增删与提醒 |
| 便签 | 彩色便签墙，输入自动保存 |
| 浏览器 | 多标签浏览器壳；需要真实算力时用「远程网关」接一台你自己的主机 |
| 用户系统 | 注册 / 登录 / 游客三种入口，PBKDF2-SHA256 本地散列口令 |
| 数据分离 | 每个账号独立的 `krs.fs.v3::<uid>` 与 `krs.prefs.v1::<uid>`，游客用 `::guest`，切账号即切数据域 |
| 数据留存 | 文件与设置写 `localStorage`，刷新、关闭页面不丢；设置里可导出 JSON 备份 |

## 本地运行

```bash
cd krs-virtual-pc
python3 -m http.server 8000 --bind 127.0.0.1
# 打开 http://127.0.0.1:8000/
```

不需要 `npm install`，没有构建步骤，改文件后刷新即可。

## 部署（均为 0 元）

**GitHub Pages（当前线上方式）**

1. 推送到公开仓库的 `main` 分支；
2. 仓库 Settings → Pages → Source 选 **GitHub Actions**（若报 `Resource not accessible by integration`，说明 `GITHUB_TOKEN` 无权建站，需要仓库所有者手动点一次）；
3. 之后每次 push 由 `.github/workflows/pages.yml` 自动发布。

**Cloudflare Pages（可选）**

- 在 Cloudflare 控制台连接同一仓库，构建命令留空、输出目录填 `/`；
- 或在仓库 Secrets 配置 `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`，由 `.github/workflows/cloudflare.yml` 自动部署（未配置时该任务自动跳过，不报错）。

## 目录结构

```
krs-virtual-pc/
├─ index.html                 落地页
├─ desktop.html               桌面系统入口
├─ _headers                   静态托管响应头
├─ legal/
│  ├─ terms.html              用户协议
│  └─ privacy.html            隐私说明
├─ assets/
│  ├─ css/
│  │  ├─ base.css             基础样式与设计变量
│  │  ├─ desktop-a.css        窗口 / 任务栏 / 开始菜单
│  │  ├─ desktop-b.css        锁屏 / 登录 / 设置
│  │  ├─ desktop.css          汇总入口
│  │  ├─ landing.css          落地页
│  │  └─ legal.css            协议页
│  └─ js/
│     ├─ account.js           账号、会话、口令散列
│     ├─ fs.js                虚拟文件系统（localStorage，v3 种子）
│     ├─ icons.js             图标库（SVG path）
│     ├─ apps.js              此电脑 / 记事本 / 终端 / 浏览器 / 设置 等
│     ├─ ooxml.js             ZIP + DOCX/XLSX/PPTX 生成内核
│     ├─ office.js            Keray Office 三合一工作台
│     ├─ apps2.js             计算器 / 闹钟 / 日历 / 便签
│     ├─ media.js             图片工坊 / 视频工坊 / 导出中心
│     ├─ desktop.js           桌面、窗口管理、任务栏、开始菜单
│     ├─ touch.js             触屏层与自带键盘
│     ├─ pointer.js           旧版虚拟鼠标（当前不加载，保留备用）
│     └─ landing.js           落地页交互
└─ .github/workflows/
   ├─ pages.yml               GitHub Pages 自动部署
   └─ cloudflare.yml          Cloudflare Pages 可选部署
```

## 关键技术实现

- **ZIP**：`assets/js/ooxml.js` 自写 store 模式打包（CRC32 查表、UTF-8 标志位、本地头 + 中央目录 + EOCD），不引入 JSZip。
- **DOCX**：`[Content_Types]` + `_rels` + `document.xml` + `styles.xml`；标题映射 Heading1–3，列表转 `•` / 数字段落，表格转 `|` 分隔段落以规避 `tbl` 结构风险。
- **XLSX**：`inlineStr` + 数字自动识别；公式单元格输出 `<f>B2*C2</f><v>30</v>`，Excel 打开即为计算结果并可自行重算。
- **PPTX**：完整最小包（theme / slideMaster / slideLayout / presentation），每页文本框按 EMU 定位（1 英寸 = 914400 EMU）。
- **表格公式**：先替换单元格引用，再对表达式做字符集白名单后求值，避免直接 `eval` 任意脚本。
- **自带键盘**：用内部 `caret` 记录插入位置，避免点键盘导致输入框失焦后 `selectionStart` 归零、字符顺序错乱；`execCommand` 不可用时降级为 `Range` 插入。
- **多媒体**：图片处理走 `canvas`，视频截帧走 `video + canvas`，片段录制走 `canvas.captureStream()` + `MediaRecorder`。

## 已知限制

- 账号与文件是本机 `localStorage`，**不跨设备同步**；清除站点数据等于格式化这台虚拟电脑。
- DOCX 导出不嵌入图片（编辑区内的图片在导出时以占位文本呈现）。
- WebM 片段由 `MediaRecorder` 生成，部分播放器会显示“时长未知”，不影响播放。
- 导出的 Office 文件为标准 OOXML，已用 LibreOffice 验证可打开；极少数第三方软件的严格校验仍可能有差异。
- 仓库为公开仓库，拿到链接的人都能访问站点；不要把真实隐私内容存进演示账号。

## 协议与边界

- 注册即须勾选《用户协议》，记录版本号与时间戳。
- 所有文件、账号、设置只写本机 `localStorage`，本站没有后端数据库，也不会上传你的内容。
- 图片、视频与 Office 文件的生成全部在浏览器内完成。
