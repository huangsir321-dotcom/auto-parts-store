# 汽配站 Cloudflare 免费部署指南（和 OFFCUT 同一套，不买服务器、不买域名）

部署完你会得到一个免费 https 地址，形如
`https://auto-parts-store.你的账号子域.workers.dev`，
顾客账户、管理员后台、订单、PDF、图片上传、AI 选品助手全部能用。
以后买了域名，再按本文最后一步绑定即可，数据不用迁移。

## 这套架构是什么（和 OFFCUT 对照）

| | OFFCUT 服装站 | 汽配站（本指南） |
|---|---|---|
| 前台+后台页面 | Cloudflare Pages 静态 SPA | Cloudflare Workers（OpenNext 适配 Next.js，页面+API 同一个 Worker） |
| 后端接口 | Worker `offcut-api`（/api/*） | 同一个 Worker 里的 Next.js API 路由 |
| 数据库 | D1（kv 表） | D1 `auto-parts-db`（kv 表，首次访问自动建表+种子） |
| 上传图片 | D1 assets 表（base64） | D1 assets 表（base64，单图 ≤1.4MB） |
| 费用 | 免费 | 免费，不绑卡（故意不用 R2，R2 开通可能要绑卡） |

代码里已经配好：`wrangler.jsonc`（Worker + D1 绑定 DB）、
`open-next.config.ts`、`package.json` 的 preview/deploy 脚本。
数据层自动识别环境：Cloudflare 上走 D1，本地仍走 `data/*.json`，
Netlify/Vercel 仍走 Neon，互不影响。

## 第 0 步：把新版代码传到 GitHub

1. 解压最新源码包，把 `auto-parts-store` 文件夹**里面的全部内容**
   拖到 GitHub 仓库 `huangsir321-dotcom/auto-parts-store` 的
   Upload files 页面，全量覆盖，点 **Commit changes**。
2. 确认仓库根目录能看到 `wrangler.jsonc`、`open-next.config.ts`、
   `DEPLOY-CLOUDFLARE.md`。看不到说明没传成功，先别往下走。

## 第 1 步：注册 / 登录 Cloudflare（免费，不绑卡）

1. 打开 https://dash.cloudflare.com/sign-up
2. 用邮箱 `huangsir321@gmail.com` 注册（或已有账号直接登录；
   如果 OFFCUT 就在你的 Cloudflare 账号下，用同一个账号登录即可，
   两个站互不影响）。
3. 去邮箱点验证链接，回到控制台。免费套餐不用绑银行卡，
   遇到要绑卡的页面直接跳过/选 Free。

## 第 2 步：先建 D1 数据库（免费）

> 其实不建也行：`wrangler.jsonc` 里没写 database_id，
> 部署时 Wrangler 会自动创建名为 `auto-parts-db` 的库并绑定。
> 但先手动建好更稳妥，部署时会自动绑到这个同名库。

1. 左侧菜单 **Storage & Databases → D1 SQL Database**
   （旧界面在 Workers & Pages → D1）。
2. 点 **Create database**，名字填 `auto-parts-db`，地区选
   Automatic（或离目标客户近的），点 Create。
3. 不用建表、不用写 SQL——网站首次被访问时自动建 kv/assets 表
   并写入种子（管理员账号 + 36 款示例产品）。

## 第 3 步：从 GitHub 导入并部署

1. 左侧 **Workers & Pages → Create → Import a repository**
   （有的界面叫 Connect to Git / Workers Builds）。
2. 授权 Cloudflare 访问你的 GitHub（按提示点 Authorize，
   只需授权 `auto-parts-store` 这一个仓库）。
3. 选择仓库 `huangsir321-dotcom/auto-parts-store`，分支 `main`。
4. 项目名填 `auto-parts-store`（必须和 `wrangler.jsonc` 里的
   name 一致，不要改）。
5. 构建设置（Build settings）这样填：
   - **Build command（构建命令）**：`npx opennextjs-cloudflare build`
   - **Deploy command（部署命令）**：`npx wrangler deploy`
   - Root directory（根目录）：留空或 `/`
6. 先别急着点 Deploy——先展开环境变量（Variables）加两个：
   - `SESSION_SECRET` = 一串 32 位以上随机字符（自己编一串
     乱码字母数字即可，不要发给任何人、不要写进 GitHub）
   - `COOKIE_SECURE` = `1`（`wrangler.jsonc` 里已预置，
     这里再填一遍无妨，保险）
7. 点 **Deploy**。第一次构建要几分钟（装依赖 + Next 构建 +
   OpenNext 转换），等状态变成 Success / Published。
8. 部署成功后页面会显示免费地址
   `https://auto-parts-store.你的账号子域.workers.dev`，点开就是你的站。

> 以后更新代码：往 GitHub 仓库 main 分支提交后，
> Cloudflare 会自动重新构建部署，不用再手动操作。

## 第 4 步：上线验证清单（逐项点一遍）

打开你的 workers.dev 地址，逐项确认：

- [ ] 首页能打开，36 款产品都有图，品类/品牌筛选、OE 搜索可用
- [ ] 语言/货币切换正常，AI 选品助手能推荐产品
- [ ] 注册一个顾客账号 → 把产品加进询价清单 → 直接下单成功，
      顾客中心能看到订单，能下载订单 PDF
- [ ] 管理员登录（`admin@apex-auto.example` / `Admin123456`）
      → 后台仪表盘、商品、询盘、订单、用户、操作记录都正常
- [ ] 后台编辑一款产品，上传一张图片（**≤1.4MB**，大了会提示
      先压缩）→ 保存 → 前台能看到新图
- [ ] 数据持久：刷新页面、过几分钟再打开，刚才的订单/改动还在
      （数据在 D1 里，不会像本地文件那样丢）

## 第 5 步：立刻改默认密码（重要！）

1. 管理员登录后进后台「账号安全」，把默认密码 `Admin123456`
   改成你自己的强密码。
2. 后台「用户管理」里把演示顾客 `demo@customer.example` 禁用。
3. 管理员邮箱还是占位 `admin@apex-auto.example`——正式推广前
   换成你的真实邮箱（后台用户管理里改，或告诉助手帮你改代码种子；
   注意改种子只影响全新数据库，已上线的数据要在后台改）。

## 以后买域名了怎么绑

1. 域名买好后（建议直接在 Cloudflare 买或把 DNS 托管到 Cloudflare），
   进 Workers & Pages → `auto-parts-store` → Settings →
   **Domains & Routes → Add → Custom domain**，填你的域名。
2. Cloudflare 自动配 DNS 和 https 证书，几分钟生效。
3. workers.dev 免费地址可以保留或关掉，数据都在同一个 D1 里，不用迁移。

## 常见问题排查

- **构建失败**：先看构建日志最后几行。最常见是 GitHub 仓库里
  不是最新代码（根目录缺 `wrangler.jsonc`）——回第 0 步重传。
  构建命令必须是 `npx opennextjs-cloudflare build`，
  不能只填 `npm run build`（那只构建 Next，不生成 Worker）。
- **打开页面 500 / 产品为空**：多半是 D1 没绑上。进项目
  Settings → Bindings，确认有一条 D1 绑定，变量名 `DB`，
  数据库 `auto-parts-db`；没有就手动 Add → D1 database，
  变量名填 `DB` 选这个库，然后重新部署一次。
- **上传图片报错**：Cloudflare 上单图限 1.4MB（D1 单行 2MB 限制），
  先把图片压缩到 1.4MB 以内再传；jpg/png/webp/svg 都可以。
- **登录后马上掉线**：确认 `COOKIE_SECURE=1` 已设置且用的是
  https 地址访问（workers.dev 本身就是 https）。
- **免费额度**：Workers 免费版每天 10 万次请求、D1 免费
  500MB/库，对询价站前期足够；真超了再考虑升级，不用提前花钱。
- **本地开发不受影响**：双击 `start-windows.bat` 还是原来的
  本地模式（数据存 `data/*.json`）。想在本地模拟 Cloudflare+D1，
  用 `npm run preview`（构建后在本地 Workers 运行时打开）。
