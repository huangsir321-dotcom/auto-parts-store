# Netlify 免费部署手把手指南（汽配外贸独立站）

照着一步步点就能上线，不需要服务器，自动带 https，网址形如
`https://你的站名.netlify.app`。以后买了域名可以再绑上去（见最后）。

整体顺序（**顺序很重要**）：

1. 先把最新代码上传到 GitHub 仓库
2. 去 neon.tech 免费建一个云数据库，复制连接串
3. Netlify 用 GitHub 登录，导入仓库，**先填好环境变量再点部署**
4. 部署成功后按验证清单逐项检查，并立刻改管理员默认密码

> ⚠️ 为什么必须先填数据库再部署/注册：Netlify 是无状态平台，网站本地文件
> 不持久。账号、产品、订单、询盘都存在云数据库（Neon）里；如果没填
> `DATABASE_URL` 就部署、注册、下单，这些数据随时会丢。图片上传不用担心，
> 代码已适配 Netlify Blobs 云存储，自动生效，不用填任何变量。

准备好：你的 GitHub 账号（仓库 `huangsir321-dotcom/auto-parts-store` 已建好）、
邮箱。所有密码只在你自己浏览器里输入，**不要把密码、数据库连接串发到聊天里**。

---

## 第 0 步：把最新代码上传到 GitHub

GitHub 仓库里现在是旧版代码（没有 Netlify 配置）。先更新：

1. 解压最新的 `auto-parts-store-source.zip` 到一个新文件夹。
2. 打开 https://github.com/huangsir321-dotcom/auto-parts-store
3. 点 **Add file → Upload files**。
4. 把解压后 `auto-parts-store` 文件夹**里面的全部内容**拖进上传区
   （拖里面的文件和文件夹，不要拖最外层文件夹本身）。
   - 同名文件会自动覆盖旧版，这是我们想要的。
   - 不要上传 `node_modules`、`.next` 文件夹（压缩包里本来就没有，
     如果你本地跑过项目生成了它们，不要拖进去）。
   - 不要上传 `.env.local` 这类带密钥的文件。
5. 页面底部点绿色 **Commit changes**，等上传完成，仓库根目录能看到
   `netlify.toml` 和 `DEPLOY-NETLIFY.md` 就对了。

> 只想传改动文件也可以：`netlify.toml`、`DEPLOY-NETLIFY.md`（新增）、
> `package.json`、`package-lock.json`、`src/lib/uploads.ts`（新增）、
> `src/app/api/admin/upload/route.ts`、`src/app/api/uploads/[file]/route.ts`、
> `.env.example`、`.gitignore`、`README.md`。注意带路径的文件要保持
> 文件夹层级（把整个 `src` 文件夹拖进去最省事）。拿不准就按上面的全量覆盖传。

---

## 第 1 步：在 Neon 建免费云数据库，复制连接串

1. 打开 https://neon.tech ，点 **Sign up**，选 **Continue with GitHub**
   用你的 GitHub 账号登录授权（免费，不用绑卡）。
2. 首次进入会让你创建项目（Create project）：名字随便填，比如
   `auto-parts-store`；区域（Region）选离客户近的，默认也行；点 Create。
3. 创建好后页面会显示 **Connection string（连接串）**，形如：
   `postgresql://用户名:密码@ep-xxxx.aws.neon.tech/neondb?sslmode=require`
   点旁边的复制按钮，把整串复制下来，先粘贴到你自己的记事本里备用。
   - 如果没看到：左侧菜单 **Dashboard** 或项目页的 **Connect** 按钮里有。
   - 连接串里带密码，相当于数据库钥匙，不要发给任何人、不要发到聊天里。
4. 数据库不用建表、不用填数据：网站第一次访问会自动建表并写入种子数据
   （预置管理员/演示账号 + 36 款示例产品）。

---

## 第 2 步：Netlify 用 GitHub 登录并导入仓库

1. 打开 https://app.netlify.com ，点 **Sign up**（或 Log in），
   选 **GitHub**，用你的 GitHub 账号授权登录。
   - Netlify 会请求授权访问仓库，按页面提示同意；如果让你选择仓库范围，
     至少勾选 `auto-parts-store` 这个仓库。
2. 进入控制台后点 **Add new site → Import an existing project**。
3. 选 **GitHub**，在仓库列表里找到并点击 `auto-parts-store`。
   - 列表里没有：点列表下方配置 GitHub 权限的链接，把
     `auto-parts-store` 仓库授权给 Netlify 后刷新。
4. 进入部署配置页，核对（一般会自动填好，来自仓库里的 `netlify.toml`）：
   - Branch to deploy：`main`
   - Build command：`npm run build`
   - Publish directory：`.next`
   - 如果和上面不一致，改成上面这样。Next.js 运行时插件由 Netlify
     自动安装，不需要你手动加任何插件。

## 第 3 步：先填环境变量，再点部署（关键，别跳过）

还在刚才的配置页，往下找 **Environment variables（环境变量）** 区域，
点 **Add environment variables**，逐个添加下面 3 个（Key 填左边、Value 填右边）：

| Key | Value 填什么 |
| --- | --- |
| `DATABASE_URL` | 第 1 步在 Neon 复制的整串连接串（`postgresql://...?sslmode=require`） |
| `SESSION_SECRET` | 一串你自己编的随机长字符，32 位以上，字母数字符号混着来，不要用生日/手机号。例：`k7X9pQ2mZ8vR4tY6wN3bH5jF1dS0aL9c`（请自己换一串，别照抄这个例子） |
| `COOKIE_SECURE` | `1` |

填好 3 个后，再点页面底部的 **Deploy auto-parts-store**（或 Deploy site）。

> 如果你已经先点了部署才看到这一步：别慌，去站点 **Site configuration →
> Environment variables → Add a variable** 把上面 3 个补上，然后到
> **Deploys** 页点 **Trigger deploy → Clear cache and deploy site** 重新部署。
> 注意：补变量之前注册的账号/下的单不持久，会丢，重新部署后重新注册即可。
> 以后每次改环境变量，也都要重新部署才生效。

## 第 4 步：等部署完成，打开网站

1. 部署页会显示构建进度，一般几分钟。状态变成 **Published** 就是成功。
2. 点页面上的网址（形如 `https://随机名字.netlify.app`）打开网站。
3. 想改个好记的站名：**Site configuration → General → Site details →
   Change site name**，改成比如 `apex-auto-parts`（被占用就换一个），
   网址随之变成 `https://apex-auto-parts.netlify.app`。

---

## 第 5 步：验证清单（逐项打勾）

打开你的 netlify.app 网址，依次检查：

- [ ] **首页**能打开，6 大品类、产品卡片正常显示
- [ ] **产品图**正常（36 款示例产品都有示意图，不裂图）
- [ ] 切换语言 / 货币正常；OE 搜索、品牌筛选能用
- [ ] **注册**一个新顾客账号，能登录进顾客中心
- [ ] 把产品加入询价清单，**下单**成功，顾客中心能看到订单明细
- [ ] 订单能**下载 PDF**，内容完整
- [ ] 退出后用**管理员账号**登录：`admin@apex-auto.example` / `Admin123456`，
      能进后台（仪表盘、产品、订单、询盘、用户）
- [ ] 后台新增/编辑产品时**上传一张图片**（jpg/png/webp/svg，5MB 内），
      保存后前台产品图立刻更新（图片存在 Netlify Blobs，重新部署也不会丢）
- [ ] 后台能看到刚才下的订单，能改订单状态、下载订单 PDF
- [ ] 关掉浏览器重新打开网站，刚才注册的账号还能登录、订单还在
      （说明云数据库生效，数据持久）

哪一项不对，把页面截图或报错文字发给我，我来排查，不要自己乱改配置。

## 第 6 步：立刻改掉默认密码（上线必做）

默认管理员密码是公开写在文档里的，不改等于后台敞开：

1. 用管理员账号登录 → 后台 **账号安全** → 修改密码，换成你自己的强密码。
2. 后台 **用户管理** 里把演示顾客 `demo@customer.example` 禁用
   （或改掉它的密码）。
3. 管理员邮箱 `admin@apex-auto.example` 是占位邮箱；正式推广前告诉我，
   我帮你换成你的真实邮箱并同步改代码里的种子账号。

---

## 以后更新代码

代码改好后，把新文件上传到 GitHub 仓库（第 0 步的方法），Netlify 会
**自动重新部署**，几分钟后线上就是新版。数据库和已上传图片都不受影响。

## 以后绑自己的域名

买好域名后：Netlify 站点 **Domain management → Add a domain**，
按页面提示去域名商那里加 DNS 记录（CNAME 或 A 记录），Netlify 会自动
签发 https 证书。买域名前先定品牌名，定了告诉我，我把站内品牌名一起换掉。

## 常见问题排查

- **构建失败（Deploy failed）**：点进失败的那次部署看日志，把红色报错
  截图发给我。常见原因是 GitHub 上代码没传全（比如漏了 `src` 或
  `package.json` 不在根目录），重新按第 0 步全量上传再 Trigger deploy。
- **网站能开但注册/下单后数据不见了**：多半是 `DATABASE_URL` 没填或填错。
  检查 Site configuration → Environment variables 里有这一项且值是
  Neon 连接串，然后 Trigger deploy → Clear cache and deploy site。
- **后台上传图片报错**：先截图发我。极少数情况下 Netlify 没自动注入
  Blobs 上下文，需要手动兜底：Netlify 后台 **Site configuration →
  General → Site details** 复制 **Site ID**；再到右上角头像
  **User settings → Applications → Personal access tokens → New access token**
  生成一个令牌；把两个值分别加为环境变量 `NETLIFY_SITE_ID`、
  `NETLIFY_BLOBS_TOKEN`，重新部署即可（令牌同样不要发到聊天里）。
- **登录后马上被踢出 / cookie 问题**：确认 `COOKIE_SECURE` 是 `1`，
  且用 https 网址访问（netlify.app 默认就是 https）。
- **免费额度**：Netlify 免费版和 Neon 免费版对前期询盘站足够用；
  流量/订单量大了再考虑升级或迁服务器，代码不用重写。
- **Vercel 审核通过后想切回去**：代码三路兼容（Netlify / Vercel / 本地），
  切平台只需在那边填同样的 `DATABASE_URL` 等变量，数据在 Neon 里不丢；
  只是 Netlify Blobs 里的已上传图片需要重新上传一次到 Vercel Blob。
