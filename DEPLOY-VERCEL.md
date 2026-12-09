# 部署到 Vercel（免费 https）手把手指南

> 面向没写过代码的用户，照着一步步点即可。全程免费：
> GitHub 免费仓库 + Vercel 免费版（Hobby）+ Neon Postgres 免费版 + Vercel Blob 免费版。
> 部署完你会得到一个 `https://你的项目名.vercel.app` 地址，自带 https 证书，
> 顾客账户、管理员后台、订单、图片上传都能正常用，数据存在云端不会丢。
>
> ⚠️ 顺序很重要：先部署网站（第 4 步），再加数据库和图片存储（第 5 步），
> 然后加密钥（第 6 步），最后重新部署一次（第 7 步）。加数据库之前先别注册账号/下单，
> 那时的数据存在临时文件里、会丢；加完数据库重新部署后，数据才进云端长期保存。

---

## 第 1 步：注册 GitHub 账号

GitHub 是放代码的地方，Vercel 会从这里读取代码自动部署。

1. 打开 https://github.com ，点右上角 **Sign up**。
2. 填邮箱（用你自己的邮箱，如 huangsir321@gmail.com）、设密码、起用户名
   （英文或数字，例如 `huangsir321`，这个名字以后会出现在仓库地址里）。
3. 按提示完成邮箱验证码验证，免费版选 **Free** 即可，不用绑卡。

## 第 2 步：新建仓库并上传代码

### 2.1 新建仓库

1. 登录 GitHub 后，点右上角 **+** → **New repository**。
2. **Repository name** 填项目名，例如 `auto-parts-store`（英文小写加连字符）。
3. 选 **Private**（私有，别人看不到你的代码）或 Public 都可以，推荐 Private。
4. ⚠️ **不要**勾选 "Add a README file" 等初始化选项（保持空仓库，避免上传时冲突）。
5. 点 **Create repository**。

### 2.2 上传代码（二选一）

先把源码包 `auto-parts-store-source.zip` 解压，得到 `auto-parts-store` 文件夹。

**方法 A：网页上传（不用装软件，推荐新手）**

1. 打开刚建好的仓库页面，点 **uploading an existing file** 链接
   （或 **Add file → Upload files**）。
2. 打开解压出的 `auto-parts-store` 文件夹，**全选里面的所有文件和文件夹**
   （注意：是选文件夹里面的内容，不要把外层文件夹整个拖进去，
   否则代码会多套一层目录，Vercel 会找不到项目）。
3. 把选中的内容拖进 GitHub 上传区，等上传完成。
   - ⚠️ **不要上传 `node_modules` 和 `.next` 文件夹**（本地运行过才会生成这两个，
     它们体积大且 Vercel 会自动重新安装依赖）。如果拖的时候包含了，
     上传会很慢甚至失败，先删掉这两个文件夹再拖。
   - 隐藏文件 `.env.example`、`.gitignore`、`.dockerignore` 如果拖不进去，
     不影响部署（`.env.example` 只是说明文件），可以不管。
4. 页面下方 **Commit changes** 按钮点下去，代码就进仓库了。
5. 检查一下：仓库首页应该能看到 `package.json`、`src`、`public`、`README.md`
   等文件。如果只看到一个 `auto-parts-store` 文件夹，说明多套了一层，
   需要删掉重传（按上面第 2 点选文件夹里面的内容）。

**方法 B：git 命令（装了 Git 的人用）**

在解压出的 `auto-parts-store` 文件夹里打开终端（Windows 可在文件夹空白处
右键 → 打开终端），依次执行（把地址换成你自己的仓库地址，
在仓库页点绿色 **Code** 按钮可复制）：

```bash
git init
git add .
git commit -m "auto parts store"
git branch -M main
git remote add origin https://github.com/你的用户名/auto-parts-store.git
git push -u origin main
```

`.gitignore` 已经写好了，`node_modules` 和 `.next` 不会被传上去。

## 第 3 步：注册 Vercel（用 GitHub 登录）

1. 打开 https://vercel.com ，点 **Sign Up**。
2. 选 **Continue with GitHub**，用刚才的 GitHub 账号授权登录。
3. 套餐选 **Hobby**（免费），不用绑卡。
4. 中途问你用途/团队名，随便填或跳过即可。

## 第 4 步：Import 项目并首次部署

1. 进入 Vercel 控制台，点 **Add New… → Project**。
2. 在列表里找到你的仓库 `auto-parts-store`，点 **Import**。
   - 如果列表里没有，点 **Adjust GitHub App Permissions**，
     授权 Vercel 访问这个仓库后再回来。
3. 配置页保持默认即可：
   - **Framework Preset** 应自动识别为 **Next.js**（不是就手动选 Next.js）。
   - **Root Directory** 保持 `./`（如果第 2 步代码多套了一层文件夹，
     这里要改成那个文件夹名，但更建议回 GitHub 按 2.2 重新上传）。
   - **Build Command / Install Command** 不用改（项目里的 `vercel.json` 已写好）。
   - 环境变量先不用填，下一步加数据库时会自动注入。
4. 点 **Deploy**，等 1~3 分钟，看到烟花/成功页面说明部署好了。
5. 点 **Visit** 能打开网站（地址形如 `https://auto-parts-store-xxxx.vercel.app`）。
   这时先只看页面，**先别注册/下单**（数据还没进云库），继续下一步。

## 第 5 步：添加云数据库 Neon 和图片存储 Blob（都免费）

这一步是关键：Vercel 上没有持久硬盘，账号、产品、订单必须存云数据库，
后台上传的图片必须存云存储，否则重启就丢。

### 5.1 添加 Neon Postgres（数据库）

1. 在 Vercel 打开你的项目，点顶部 **Storage** 标签。
2. 点 **Create Database**（或 **Connect Database**），选 **Neon**（Postgres）。
3. 套餐选 **Free**，区域（Region）选离客户近的（欧美客户多选
   Washington / Frankfurt，东南亚多选 Singapore），名字随便填，点 **Create**。
4. 创建后按提示 **Connect** 到你的项目（选当前项目，环境勾选
   Production / Preview / Development 全勾）。
5. 连接成功后，Vercel 会**自动**给项目注入 `DATABASE_URL` 等环境变量，
   你不用手填。可以在 **Settings → Environment Variables** 里看到它。

### 5.2 添加 Vercel Blob（图片存储）

1. 还在 **Storage** 标签，点 **Create** → 选 **Blob**。
2. 名字随便填（如 `product-images`），Access 选 **Public**，点 **Create**。
3. 同样 **Connect** 到当前项目，环境全勾。
4. 连接后会自动注入 `BLOB_READ_WRITE_TOKEN` 环境变量，不用手填。

> 免费额度说明：Neon 免费版和 Blob 免费版对新店起步足够；
> 以后流量大了再升级套餐，代码不用改。

## 第 6 步：添加 SESSION_SECRET 和 COOKIE_SECURE

1. 项目页点 **Settings → Environment Variables**。
2. 添加第一条：
   - **Key** 填 `SESSION_SECRET`
   - **Value** 填一串随机长字符（至少 32 位，字母数字混合）。
     生成方法：用任意密码生成器生成 32 位以上随机字符粘贴进来即可；
     电脑装了 Node 的话，在终端运行
     `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
     会打印一串，复制它。
   - 环境勾选 Production / Preview / Development，点 **Save**。
3. 再添加第二条：**Key** 填 `COOKIE_SECURE`，**Value** 填 `1`，同样保存。
   （让登录 cookie 只走 https，更安全。）

## 第 7 步：重新部署（让数据库和密钥生效）

环境变量改了必须重新部署才生效：

1. 点顶部 **Deployments** 标签。
2. 最新一条部署右边点 **…** → **Redeploy** → 确认 **Redeploy**。
3. 等部署完成（状态变 Ready）。

## 第 8 步：打开网站验证 + 改管理员密码

1. 打开 `https://你的项目名.vercel.app`（在项目页顶部能看到正式地址）。
2. 检查：首页产品能显示、语言/货币能切换、动画教程能播。
3. 点登录，用预置管理员账号登录：
   - 邮箱：`admin@apex-auto.example`
   - 密码：`Admin123456`
4. ⚠️ **登录后第一件事改密码**：进后台 `/admin` → 账号安全 → 修改密码，
   设一个只有你知道的强密码。默认密码是公开写在源码里的，不改等于后台敞开。
5. 再试一遍完整流程：注册一个顾客账号 → 把产品加入询价清单 → 下单 →
   顾客中心能看到订单 → 管理员后台能看到订单并下载 PDF →
   后台商品管理上传一张图片，前台能显示。
   都正常，说明云数据库和图片存储都通了。
6. 演示顾客账号 `demo@customer.example / Demo123456` 也可以登录体验，
   正式营业前建议在后台用户管理里禁用它。

## 第 9 步：以后更新代码如何自动重新部署

Vercel 已和 GitHub 仓库绑定，**往仓库推新代码就会自动重新部署**，不用手动操作：

- 网页改法：在 GitHub 仓库里点开文件 → 铅笔图标编辑 → Commit changes，
  Vercel 自动开始部署，1~3 分钟后新版上线。
- 拿到新版源码包时：把改动的文件通过 GitHub 网页 **Add file → Upload files**
  覆盖上传（同名文件会被替换），Commit 后自动部署。
  同样不要传 `node_modules` / `.next`。
- git 改法：本地改完 `git add . && git commit -m "update" && git push`，
  自动部署。
- 部署进度在 Vercel 项目 **Deployments** 标签看；部署失败时点进去看日志，
  也可以先一键 **Redeploy** 上一个成功版本回滚（Deployments 里选旧版本
  → … → Promote to Production）。

## 第 10 步：绑自己的域名（概要）

等你买好域名（例如在阿里云/腾讯云/Namecheap/Cloudflare 注册）后：

1. Vercel 项目 **Settings → Domains**，输入你的域名（如 `gearviaparts.com`），
   点 **Add**。
2. Vercel 会显示要添加的 DNS 记录，一般是：
   - 主域名 `@` 加一条 **A 记录** 指向 Vercel 给的 IP，或
   - `www` 加一条 **CNAME 记录** 指向 `cname.vercel-dns.com`。
   以 Vercel 页面当时显示的为准，照抄到域名注册商的 DNS 解析设置里。
3. 等 DNS 生效（几分钟到几小时），Vercel 会自动签发 https 证书，
   之后 `https://你的域名` 就能访问，不用自己配证书。
4. 建议同时把 `www.你的域名` 也添加上，并设置跳转到主域名（Vercel 页面有选项）。

---

## 常见报错处理

| 现象 | 原因和处理 |
|---|---|
| Import 时找不到仓库 | Vercel 没拿到 GitHub 授权：Add New → Project 页点 Adjust GitHub App Permissions，勾选该仓库 |
| 部署失败：`No Next.js version detected` / 找不到 package.json | 代码多套了一层文件夹。回 GitHub 检查仓库根目录有没有 `package.json`，没有就按第 2.2 步重新上传（选文件夹里面的内容） |
| 部署失败：Build 出错 | 点 Deployments 里失败的那条看日志，把报错截图发给开发/助手；先确认本地 `npm run build` 能通过再上传 |
| 网站能打开但产品/登录报错、数据重启就丢 | 还没加 Neon 数据库，或加了没 Redeploy。按第 5.1 + 第 7 步操作 |
| 后台上传图片失败或刷新后图片没了 | 还没加 Blob 存储，或加了没 Redeploy。按第 5.2 + 第 7 步操作 |
| 登录后马上掉线 / cookie 不生效 | 检查 `COOKIE_SECURE=1` 是否已添加并 Redeploy；确认用 https 地址访问（不要用 http） |
| 改了环境变量没效果 | 环境变量改完必须 Redeploy（第 7 步），只保存不生效 |
| 上传代码到 GitHub 特别慢/失败 | 多半是把 `node_modules` 一起拖了，删掉 `node_modules` 和 `.next` 再上传 |
| 域名绑了打不开 | DNS 还没生效，等几小时再看；核对 A/CNAME 记录是否照 Vercel 页面抄对 |

## 上线前检查清单

- [ ] 管理员默认密码已修改，演示顾客账号已禁用
- [ ] Neon 数据库和 Blob 已连接，`DATABASE_URL`、`BLOB_READ_WRITE_TOKEN` 在环境变量里能看到
- [ ] `SESSION_SECRET` 已设置（随机长串）、`COOKIE_SECURE=1`
- [ ] 注册 → 下单 → 后台查单 → 下载 PDF → 上传图片，全流程在 https 地址上试过
- [ ] 品牌名、真实产品、联系方式已换成自己的（后台商品管理可改产品；
      品牌名在源码 `src/data/site.ts`，改完推 GitHub 自动部署）
