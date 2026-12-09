# 汽配外贸独立站（Next.js 全栈工程）

真正的工程源码，不是静态单文件：Next.js (App Router) + TypeScript + React，带后端询价 API。
功能：6 大品类 24 款示例产品（覆盖 Toyota/Honda/Nissan/Mitsubishi/Isuzu/Ford/Hyundai/Kia/Volkswagen/BMW/Mercedes-Benz/Suzuki 12 个适配汽车品牌，首页可按品牌筛选）、
OE 号搜索、Year/Make/Model 车型适配、刹车盘 360° 拖动旋转 + 爆炸拆解、AI 选品助手、
7 套动画安装教程（刹车片/机油滤清器/火花塞/减震器/发电机/水箱/空气滤清器）、
12 种语言（EN/中文/日本語/ES/AR/FR/DE/PT/RU/TH/ID/VI，阿拉伯语 RTL）、
12 种货币切换（USD/EUR/GBP/JPY/CNY/AED/SAR/AUD/CAD/SGD/THB/IDR）、
服务市场含日本（点市场卡片联动语言+货币）、询价清单 + 后端保存 + 双 WhatsApp 跳转。
新增：顾客账户（注册/登录/下单/我的订单/订单PDF）、管理员后台（上架/商品/询盘/订单/用户/操作记录/账号安全）。

## 账户与管理员后台（重要）

### 默认账号（本地演示用）

| 角色 | 邮箱 | 密码 | 入口 |
|---|---|---|---|
| 管理员 | `admin@apex-auto.example` | `Admin123456` | 登录后进 `/admin` |
| 演示顾客 | `demo@customer.example` | `Demo123456` | 登录后进 `/account` |

> ⚠️ **安全提醒：首次登录后立即在「账号安全」里改管理员密码；正式上线前把管理员邮箱换成真实邮箱**
> （后台「用户管理」重置密码，或直接改 `data/users.json` 里的 email 后用新邮箱登录）。
> 密码以 PBKDF2-SHA256 加盐哈希存储（旧 scrypt 哈希仍可校验），禁止明文；会话为 httpOnly cookie + 服务端 session 记录，
> 改密码/禁用/重置密码后旧会话立即失效。

### 顾客端

- 注册 `/register`、登录 `/login`（顶栏也有入口）
- 顾客中心 `/account`：我的订单（详情含商品/数量/单价/总价/状态）、我的询盘、
  账号安全（改密码、登录记录）
- 下单：首页询价清单点「直接下单」（需登录，未登录自动跳登录页），
  生成订单号 `ORD-日期-序号`，状态 `pending` 待管理员确认；
  原询价提交 + 双 WhatsApp 流程保留不变
- 订单 PDF：顾客中心或后台点「下载订单PDF」
  （接口 `GET /api/orders/[id]/pdf`，仅管理员或订单本人可下载，
  含订单号/日期/顾客信息/商品明细/总价/双 WhatsApp 与邮箱）

### 管理员后台 `/admin`（仅管理员，未登录跳登录页、顾客账号无权限）

- 仪表盘：产品/已上架/询盘/订单/用户数、订单金额
- 上架管理：单款上架/下架开关 + 勾选批量上下架，下架后前台立即不可见
- 商品管理：新增/编辑/删除产品（名称/品牌/OE/品类/适配/年款/MOQ/priceUSD），
  持久化到 `data/products.json`，前台与 AI 助手只显示已上架产品
- 批发询盘：列表/详情，标记新询盘/跟进中/已处理
- 订单管理：列表/详情，改状态（pending/confirmed/shipped/completed/cancelled），下载订单 PDF
- 用户管理：列表、启用/禁用（禁用后不能登录）、重置密码（临时密码只显示一次）
- 操作记录：管理员关键操作与登录事件（`data/logs.json`）
- 账号安全：管理员改密码、最近登录与安全事件

### 数据文件（data/，文件存储）

| 文件 | 内容 |
|---|---|
| `data/users.json` | 用户（密码为 PBKDF2 哈希） |
| `data/sessions.json` | 登录会话（只存 token 哈希） |
| `data/products.json` | 产品（后台增删改/上下架以此为准，首次运行由 `src/data/products.ts` 种子生成） |
| `data/orders.json` | 订单 |
| `data/inquiries.json` | 批发询盘 |
| `data/logs.json` | 操作记录 |

数据层三模式（`src/lib/store.ts`，优先级 D1 > Neon > 本地 JSON）：
Cloudflare Workers 上用 D1 的 kv 表（见 `DEPLOY-CLOUDFLARE.md`）；
有 `DATABASE_URL` 时用 Neon Postgres 的 kv 表（Netlify / Vercel 部署用，
见 `DEPLOY-NETLIFY.md` / `DEPLOY-VERCEL.md`）；无则用本地 JSON 文件
（本地开发 / 自有服务器 Docker 用）。后台上传图片四路兼容
（`src/lib/uploads.ts`）：Cloudflare 上存 D1 assets 表（单图 ≤1.4MB），
Netlify 上存 Netlify Blobs，有 `BLOB_READ_WRITE_TOKEN` 时存 Vercel Blob，
否则存本地 `public/uploads/`。
环境变量见 `.env.example`：上线在 `.env.local` 设置 `SESSION_SECRET` 为随机长字符串，
HTTPS 时设 `COOKIE_SECURE=1`。

## 本地部署

不需要 conda / Python 虚拟环境，只需要 Node.js。

### Windows 一键启动（推荐）

1. 安装 Node.js 18.18+（推荐 LTS 20/22）：https://nodejs.org
2. 解压源码，进入 `auto-parts-store` 文件夹
3. 双击 `start-windows.bat`：它会自动检查 Node 版本、首次运行自动 `npm install`、
   启动开发服务器并打开浏览器 http://localhost:3000
4. 使用期间保持黑色窗口开着；停止服务在窗口里按 `Ctrl + C`

### 手动启动（Mac / Linux / Windows 通用）

1. 安装 Node.js 18.18+（推荐 20/22）：https://nodejs.org
2. 解压源码，进入目录：
   ```bash
   cd auto-parts-store
   npm install
   npm run dev
   ```
3. 浏览器打开 http://localhost:3000
4. 改代码保存后页面自动刷新；停止服务按 `Ctrl + C`。

## 改内容的位置

| 改什么 | 文件 |
|---|---|
| 品牌名、双 WhatsApp、邮箱 | `src/data/site.ts` |
| 产品 | 后台 `/admin` 商品管理（存 `data/products.json`）；种子数据在 `src/data/products.ts`（sample 示例） |
| 货币与汇率 | `src/data/currencies.ts`（静态参考汇率，上线可接实时汇率 API） |
| 动画教程步骤文案 | `src/data/tutorials.ts`（新增教程加一项，scene 选已有画法） |
| 界面文案 / 12 语言包 | `src/i18n/index.ts` |
| 360° 展示组件 | `src/components/BrakeViewer.tsx` |
| 教程播放器与 SVG 画法 | `src/components/TutorialPlayer.tsx` |
| 首页结构 | `src/app/page.tsx`，样式 `src/app/globals.css` |
| 询价后端 API | `src/app/api/inquiry/route.ts`，数据存 `data/inquiries.json` |
| AI 选品助手 | 前端 `src/components/AiAssistant.tsx`，后端 `src/app/api/assistant/route.ts` |

## 询价数据

买家提交询价 → `POST /api/inquiry` 服务端校验 → 追加保存到 `data/inquiries.json`，
同时返回带清单文案的双 WhatsApp 链接数组 `whatsappUrls`（兼容字段 `whatsappUrl` 为第一个）。

## 双 WhatsApp 配置

站内支持两个 WhatsApp：销售咨询（Sales）+ 售后支持（Support），
页脚、询价联系区并列显示，悬浮按钮点击展开二选一，询价提交后给出两个跳转按钮。
配置在 `src/data/site.ts` 的 `whatsapps` 数组：

- `number`：带国家区号的纯数字，不要 `+` 号、空格、横线，如中国号码写 `"8617376327455"`
- `display`：页面展示格式，如 `"+86 173 7632 7455"`
- `label`：12 种语言名称（缺失语言自动回退英文）

当前两个号码均已填入：销售咨询 +86 173 7632 7455、售后支持 +86 198 5711 9953，全站生效。

## 多货币

顶部货币下拉支持 12 种常用货币：USD / EUR / GBP / JPY / CNY / AED / SAR / AUD / CAD / SGD / THB / IDR，
选择会存浏览器 localStorage。产品价以美元 `priceUSD` 为基准（sample 指示价），
按 `src/data/currencies.ts` 里的**静态参考汇率**换算显示（JPY/IDR/THB 无小数），
询价清单显示单价与参考总价。注意：汇率是参考值，最终报价以询价为准；
上线后建议接实时汇率 API（如 exchangerate.host）定时更新汇率表。

## 多语言（12 种）

顶部语言下拉：English / 中文 / 日本語 / Español / العربية / Français / Deutsch /
Português / Русский / ไทย / Bahasa Indonesia / Tiếng Việt，选择存 localStorage，阿拉伯语 RTL。
全部 UI 文案、品类名、教程标题 12 语完整；教程每步说明 EN / 中文 / 日语完整，
其余语言回退英文，后续可在 `src/data/tutorials.ts` 逐步补译。

## 服务市场（含日本）

市场卡片：Europe / USA / Japan / Southeast Asia / Middle East，
点击自动切换对应语言 + 货币（如 Japan → 日本語 + JPY）。市场配置在 `src/data/site.ts`。
注意：部署到 Netlify / Vercel 等无状态平台时必须走云端模式（Neon 数据库 +
云端图片存储），照 `DEPLOY-NETLIFY.md` / `DEPLOY-VERCEL.md` 操作即可，
代码已支持，无需改代码。

## 部署上线 https

先说清一个概念：本项目是带后台/账户/API 的全栈应用，上线后就是
`https://你的域名` 这种网站；https 由部署平台或反向代理提供，
不需要把项目做成静态网站（见方案 C 为什么不适合）。

买域名：在域名商（如 Cloudflare Registrar、Namecheap、阿里云）购买，
然后按下面任一方案把 DNS 指向服务器/Vercel。

### 方案 A00：Cloudflare 免费部署（和 OFFCUT 同一套，当前先上线用这个）

👉 **详细手把手步骤见 [`DEPLOY-CLOUDFLARE.md`](./DEPLOY-CLOUDFLARE.md)**：
Cloudflare Workers（OpenNext 适配 Next.js）+ D1 数据库（数据+上传图片），
免费 workers.dev 子域名、自动 https、不绑卡（不用 R2）、先不买服务器和域名。
要点：`wrangler.jsonc` 已配好 D1 绑定 `DB`（库名 `auto-parts-db`，
部署时自动创建或绑同名库）；构建命令 `npx opennextjs-cloudflare build`、
部署命令 `npx wrangler deploy`；后台上传图片单图 ≤1.4MB（D1 限制）。

### 方案 A0：Netlify 免费部署（备选，自动 https）

👉 **详细手把手步骤见 [`DEPLOY-NETLIFY.md`](./DEPLOY-NETLIFY.md)**，面向非技术用户：
Netlify 用 GitHub 登录导入仓库、去 neon.tech 免费建数据库复制连接串、
填环境变量、部署、验证、改管理员密码，每步都写清了。
要点：`netlify.toml` 已配好（Next.js Runtime 由 Netlify 自动安装，不要锁定版本）；
图片上传自动存 Netlify Blobs，无需填变量；数据库必须先填好 `DATABASE_URL`
再部署/注册，否则数据不持久。

### 方案 A：Vercel 免费部署（无服务器，自动 https）

👉 **详细手把手步骤见 [`DEPLOY-VERCEL.md`](./DEPLOY-VERCEL.md)**，面向非技术用户，
从注册 GitHub、上传代码、Vercel 导入、添加免费 Neon 数据库和 Blob 图片存储、
设置密钥、重新部署、验证改密码，到以后更新代码和绑域名，每步都写清了。

要点：数据层已支持云端模式——Vercel Storage 添加 Neon 后自动注入
`DATABASE_URL`，账号/产品/订单存 Neon Postgres 的 kv 表；添加 Blob 后自动注入
`BLOB_READ_WRITE_TOKEN`，后台上传图片存云端返回公开 URL。两者都加好并
Redeploy 后，`https://项目名.vercel.app` 即可正式使用，数据不会丢。

### 方案 B：云服务器 + Docker（推荐，数据直接持久化）

适合阿里云/腾讯云/AWS/搬瓦工等任意云服务器（2 核 2G 起），
JSON 文件存储和图片上传开箱可用。

1. 买服务器（Ubuntu 22.04+）和域名，域名 DNS 加一条 A 记录
   指向服务器公网 IP（`@` 和 `www` 各一条）。
2. 服务器装 Docker 后，把源码传上去，在项目目录执行：
   ```bash
   cp .env.example .env   # 改 SESSION_SECRET 为随机长字符串
   docker compose up -d --build
   ```
   应用只监听本机 `127.0.0.1:3000`，`data/` 与 `public/uploads/`
   用 Docker 数据卷持久化，容器重建数据不丢（备份这两个卷即可）。
3. 用 Caddy 做 https 反向代理（自动签 Let's Encrypt 证书，最省事）：
   安装 Caddy 后写 `/etc/caddy/Caddyfile`：
   ```
   your-domain.com, www.your-domain.com {
       reverse_proxy 127.0.0.1:3000
   }
   ```
   `systemctl reload caddy` 后打开 `https://your-domain.com` 即可，
   证书自动续期。防火墙放行 80/443，不要对外放行 3000。
   （也可用 Nginx + certbot，原理相同：443 反代到 127.0.0.1:3000。）
4. 更新版本：拉新代码后 `docker compose up -d --build` 即可。

不用 Docker 也可以：服务器装 Node 20，`npm ci && npm run build && npm start`
（建议 pm2 守护进程），再按上面 Caddy/Nginx 反代。

### 方案 C：静态导出（不适合本项目）

`next export` / `output: "export"` 只能导出纯静态页面，会失去
管理员后台、顾客账户、订单/询盘 API、图片上传、AI 助手接口等全部
服务端功能。本项目不要用静态导出；要 https 用方案 A 或 B。

### 上线前检查清单

- [ ] 管理员默认密码已改、管理员邮箱换成真实邮箱
- [ ] `.env` 里 `SESSION_SECRET` 已换随机长字符串，`COOKIE_SECURE=1`
- [ ] 品牌名、真实产品、价格已替换 sample 数据
- [ ] `data/` 与 `public/uploads/` 已做备份策略（方案 B 备份数据卷）

## 项目结构

```
auto-parts-store/
├── package.json          # 脚本 dev/build/start/typecheck
├── data/inquiries.json   # 询价记录（文件存储）
├── src/
│   ├── app/
│   │   ├── page.tsx      # 首页（搜索/产品/教程/询价）
│   │   ├── layout.tsx    # 全局布局与 SEO metadata
│   │   ├── globals.css   # 全局样式（无外部 CDN）
│   │   ├── api/inquiry/route.ts  # 询价后端 API
│   │   └── api/assistant/route.ts # AI 选品助手 API（规则匹配，可接大模型）
│   ├── components/       # BrakeViewer / TutorialPlayer
│   ├── data/             # site / products / tutorials / currencies
│   └── i18n/             # 12 种语言包
└── README.md
```

## 常用命令

```bash
npm run dev        # 本地开发
npm run typecheck  # TypeScript 检查
npm run build      # 生产构建
npm start          # 生产启动
```


## AI 选品助手

右下角蓝色悬浮按钮（在 WhatsApp 按钮上方）。买家用自然语言（中英文）输入
车型 / 品牌 / OE 号 / 零件名 / 年款 / 预算，如「Toyota Hilux brake pad」或
「丰田海拉克斯刹车片，预算20美元」，助手调 `POST /api/assistant`，
在站内产品数据里规则匹配打分，回复推荐产品卡片（指示价按当前货币显示），
可一键加入询价清单；无匹配时引导用 WhatsApp 询价。
助手文案中英文完整，其余语言界面文案已翻译、回复回退英文。

接真实大模型（可选）：复制 `.env.example` 为 `.env.local` 并填 `OPENAI_API_KEY`，
再在 `src/app/api/assistant/route.ts` 里把规则匹配结果作为上下文调用模型 API
生成回复；未配置 Key 时自动使用内置规则引擎，不影响使用。

## 品牌与产品

当前 36 款为 sample 示例产品（6 大品类各 6 款，每款带示意图），覆盖 12 个适配汽车品牌：
Toyota / Honda / Nissan / Mitsubishi / Isuzu / Ford / Hyundai / Kia /
Volkswagen / BMW / Mercedes-Benz / Suzuki。首页「按汽车品牌选购」筛选条可与
品类、OE 搜索、Year/Make/Model 组合筛选。换真实产品时改 `src/data/products.ts`
（每款含 brand / OE 号 / 适配车型 / 年款 / MOQ / priceUSD），并去掉 sample 标注。

## 背景与视觉

深色工业风：CSS 渐变 + 网格纹理 + 首屏旋转齿轮装饰（纯 CSS/SVG，无外部图片），
卡片悬停浮起与橙色高亮。样式在 `src/app/globals.css` 后半段，可按品牌色调整。

## 产品图片与后台上传

- 每款产品有 `image` 字段。36 款种子产品各有一张 SVG 示意图在
  `public/products/<产品id>.svg`（按零件类型绘制：刹车盘/刹车片/滤清器/
  火花塞/减震器/发电机/水箱等，深色+橙色统一风格，无外部图片、无版权问题）；
  无图产品前台自动显示品类占位图 `public/products/placeholder-<品类>.svg`。
- 后台「商品管理」新增/编辑货品时可添加图片，二选一：
  1. 点「📷 上传货品图片」选本地文件（jpg/png/webp/svg，≤5MB），
     走 `POST /api/admin/upload`（仅管理员，校验类型/大小/文件头，随机文件名），
     文件存 `public/uploads/` 并返回 `/uploads/...` URL，表单即时预览；
  2. 直接填图片 URL（`/uploads/...`、`/products/...` 或外部 `https://...`）。
  保存后前台产品卡片、AI 助手、询价清单、订单详情立即显示新图；
  上传与换图都会写入后台「操作记录」。
- 种子合并：`data/products.json` 已有数据时，新种子产品按 id 补入、
  已有产品不覆盖（只给缺图的老种子产品补示意图），后台改动不会被冲掉。
- 上线建议：自有服务器可继续用 `public/uploads/`（记得备份该目录）；
  Vercel 部署时在 Storage 添加 Blob（自动注入 `BLOB_READ_WRITE_TOKEN`），
  上传自动改存云端，见 `DEPLOY-VERCEL.md` 第 5.2 步。
