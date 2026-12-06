# KRS virtual pc

一个 Win11 风格「虚拟云电脑」Web 站点：**纯静态、零依赖、零构建**，可以 0 元跑在 GitHub Pages 或 Cloudflare Pages 上。

- 落地页：`index.html`
- 桌面环境：`desktop.html`（锁屏 → 桌面 → 开始菜单 / 任务栏 / 8 个内置应用）
- 系统标注：Windows 11 专业版 24H2 · 内部版本 KRS.26100 · 设备名 `KRS-VPC`
- 条款：`legal/terms.html`（用户协议）、`legal/privacy.html`（隐私说明）

> 本产品是界面演示，不是真实的 Windows 或虚拟机，也不提供真实算力与云端存储。Windows 为 Microsoft 的商标，本站与其无附属关系。

## 本轮实现的能力

| 需求 | 实现方式 |
| --- | --- |
| 用户系统（注册 / 登录） | `assets/js/account.js`：本机账号表 + 会话；PBKDF2-SHA256（1200 次迭代 + 随机盐），非安全上下文降级为本地弱散列并打 `w` 标记 |
| 数据分离 | 每个账号独立的 `krs.fs.v1::<uid>` 与 `krs.prefs.v1::<uid>`；游客用 `::guest`，切账号即切数据域 |
| 操作暂时保存 | 虚拟磁盘与外观设置写 `localStorage`，刷新/关页面不丢；支持导出/导入 JSON 备份 |
| 免责与用户协议 | 注册强制勾选（记录版本与时间戳）；独立条款页；落地页页脚常年入口 |
| 移动端横屏 | `@media (orientation: landscape) and (max-height: 560px)`：图标、任务栏、窗口、开始菜单、锁屏整体压缩 |
| 模拟鼠标 / 键盘 | `assets/js/pointer.js`：虚拟光标 + 触控板手势（拖动移动、轻点左键、长按或双指点按右键、双指上下滚动），以及可发按键与组合键的虚拟键盘 |

### 触控板手势

| 手势 | 行为 |
| --- | --- |
| 单指拖动 | 移动光标（光标悬在手指上方 36px，避免遮挡） |
| 单指轻点 | 左键单击（自动聚焦输入框） |
| 快速轻点两次 | 双击 |
| 长按 0.56s 不动 | 右键菜单 |
| 双指轻点 | 右键菜单 |
| 双指上下滑动 | 滚轮（自动找光标下最近的可滚动容器） |

锁屏阶段不启用光标，保持原生触控（输入框、滚动都按系统习惯走）；进入桌面才切换成鼠标模拟，左下角两个按钮可随时开关指针与虚拟键盘。虚拟键盘带 `Ctrl / Shift / Alt` 粘滞修饰键，以及全选、复制、粘贴、撤销、关闭窗口、开始菜单等快捷操作。

## 目录结构

```
krs-virtual-pc/
├─ index.html                 落地页
├─ desktop.html               桌面环境
├─ legal/terms.html           用户协议
├─ legal/privacy.html         隐私说明
├─ assets/
│  ├─ css/base.css            设计令牌、重置、按钮
│  ├─ css/landing.css         落地页样式
│  ├─ css/desktop.css         桌面样式入口（@import 两个分片）
│  ├─ css/desktop-a.css       桌面样式上篇：变量、外壳、任务栏、开始菜单
│  ├─ css/desktop-b.css       桌面样式下篇：窗口、应用、触控、横屏适配
│  ├─ css/legal.css           条款页样式
│  ├─ js/icons.js             内联 SVG 图标集（无 emoji、无外部字体）
│  ├─ js/account.js           本机账号系统（注册 / 登录 / 改名 / 改密 / 备份 / 删号）
│  ├─ js/fs.js                虚拟文件系统（按账号隔离）
│  ├─ js/apps.js              8 个应用：资源管理器 / 记事本 / 终端 / 设置 / 浏览器 / 远程网关 / 关于 / 回收站
│  ├─ js/desktop.js           桌面内核：窗口管理、开始菜单、任务栏、任务视图、右键菜单、锁屏
│  ├─ js/pointer.js           虚拟鼠标与虚拟键盘
│  ├─ js/landing.js           落地页交互
│  └─ img/favicon.svg         品牌图标
├─ .github/workflows/         GitHub 自动部署（Pages + 可选 Cloudflare）
├─ _headers                   Cloudflare Pages 安全响应头
└─ wrangler.toml              Cloudflare Pages 项目配置
```

## 本地预览

```bash
cd krs-virtual-pc
python3 -m http.server 8000
# 打开 http://127.0.0.1:8000/index.html
```

不要直接双击 `index.html`（`file://` 下 localStorage 与相对路径行为不稳定）。

想在桌面浏览器里试触控板手势：访问 `desktop.html?pad=1`，会用鼠标模拟触屏（左键拖拽 = 移动光标）。

## 部署：GitHub 自动部署（默认，0 元）

1. 把本目录推到 GitHub 仓库（任意 public 仓库即可）。
2. 仓库 → Settings → Pages → Build and deployment → Source 选 **GitHub Actions**（本仓库的 workflow 会尝试自动启用）。
3. 之后每次 push 到 `main`，`.github/workflows/pages.yml` 会自动发布到 `https://<用户名>.github.io/<仓库名>/`。

不需要任何 Token、不需要付费、不需要绑定银行卡。公开仓库的 Actions 与 Pages 都在免费额度内。

## 部署：Cloudflare Pages（可选，需要 API Token）

仓库推到 GitHub 后，若想用 `xxx.pages.dev` 域名或自定义域名：

1. Cloudflare 控制台建一个 **Pages:Edit** 权限的 API Token，并记下 Account ID。
2. 仓库 → Settings → Secrets and variables → Actions，新建：
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
3. `.github/workflows/cloudflare.yml` 会在检测到这两个 Secret 后自动执行
   `wrangler pages deploy . --project-name=krs-virtual-pc`；没有配置则整个 job 跳过，不影响 Pages 部署。

也可以本地一条命令直发：

```bash
export CLOUDFLARE_API_TOKEN=你的token
npx wrangler@latest pages deploy . --project-name krs-virtual-pc
```

免费额度：无限带宽、每月 500 次构建、单项目 2 万个文件（单文件 25 MB）。本项目是纯静态小站，正常使用不会产生费用。

## 数据与隐私

- 账号、虚拟磁盘、外观设置全部在**本机浏览器**：`krs.accounts.v1`、`krs.session.v1`、`krs.fs.v1::<uid>`、`krs.prefs.v1::<uid>`。
- 口令哈希用 PBKDF2-SHA256（1200 次迭代 + 16 位随机盐），不保存明文；遗忘密码只能删号重建。
- 没有后端、没有埋点、没有第三方请求；换设备或清站点数据后数据不保留。
- 重要内容请用「设置 → 账户 → 导出备份」定期导出。

## 真实 Windows 主机接入（可选）

本站只是界面层。要让「云电脑」真能操作一台 Windows，需要你自己有一台机器，再挂到「远程网关」应用里。

方案 A：家用/办公机 + Cloudflare Tunnel（长期 0 元）

```bash
cloudflared tunnel login
cloudflared tunnel create krs-win
cloudflared tunnel route dns krs-win rdp.你的域名.com
cloudflared tunnel run --url tcp://localhost:3389 krs-win
```

再用 Apache Guacamole 把 RDP 接进来，得到 `https://guac.example.com/#/client/...` 形式的地址，粘进「远程网关」即可内嵌。

> 浏览器受同源与 `X-Frame-Options` 限制，不能直接嵌任意网页，所以远程方案必须是 Guacamole 这类允许 iframe 的网关。

## 自定义

- 品牌文案：`index.html` / `desktop.html` 内的 `KRS` 字样与 `<title>`。
- 壁纸：`assets/js/desktop.js` 的 `WALLS`（内联 SVG，改颜色即可）。
- 强调色：`assets/js/desktop.js` 的 `defaults.accent` 与设置页色板。
- 新增应用：在 `assets/js/apps.js` 加工厂函数并注册进 `KRS_APPS`，图标加到 `assets/js/icons.js`。

## 许可

站点代码可自由修改自用。品牌名、壁纸与文案归本站作者。Windows / Microsoft 为微软公司商标，本项目与其无关联。
