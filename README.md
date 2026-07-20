# MeetingBook · 智能会议室预约系统

> 面向 0 基础用户的全栈作品集项目：C 端预约 + B 端管理 + AI 一句话预约

---

## 这个项目是干什么的？

**MeetingBook** 是一个会议室在线预约网站，模拟真实产品场景：

| 角色 | 能做什么 |
|------|----------|
| **C 端（普通用户）** | 浏览会议室 → 选时段 → 预约 → 查看/取消我的预约 → AI 一句话预约 |
| **B 端（管理员）** | 管理会议室 → 配置时段与名额 → 处理预约 → 看数据指标 |

做完后你可以：
- 在浏览器里完整演示产品
- 写进简历：「独立搭建 C/B 端会议室预约全栈产品，覆盖鉴权、防超卖、AI 自然语言预约与部署」
- 面试时讲清：前端 → API → 数据库 → 鉴权 → 部署 的完整链路

---

## 技术架构（面试可讲）

```
用户浏览器
    ↓ 点击按钮
Next.js 前端页面（React）
    ↓ 调用 API
Next.js API Routes（后端接口）
    ↓ 鉴权 / 业务逻辑
NextAuth（登录） + Prisma（ORM）
    ↓ 读写数据
Neon PostgreSQL（云数据库）
    ↓ 可选
OpenAI API（AI 一句话预约）
```

---

## 演示账号

| 角色 | 邮箱 | 密码 |
|------|------|------|
| 普通用户 | `user@demo.com` | `user123` |
| 管理员 | `admin@demo.com` | `admin123` |

---

## 第一步：安装 Node.js（必做）

你的电脑需要先装 Node.js，它是运行这个项目的「引擎」。

1. 打开 [https://nodejs.org](https://nodejs.org)
2. 下载 **LTS 版本**（推荐 20.x 或 22.x）
3. 一路下一步安装
4. 打开「终端」（Mac：Spotlight 搜 Terminal）
5. 输入以下命令，看到版本号说明安装成功：

```bash
node -v
npm -v
```

---

## 第二步：下载代码并安装依赖

在终端里依次执行（把路径换成你的实际路径）：

```bash
cd /Users/yuning/Desktop/vvvvvvvv
npm install
```

**这一步在干什么？**  
`npm install` 会根据 `package.json` 下载项目需要的所有第三方库（Next.js、Prisma、NextAuth 等）。

---

## 第三步：配置环境变量

项目根目录有一个 `.env` 文件（**不会上传到 GitHub**），里面存着：

| 变量 | 作用 |
|------|------|
| `DATABASE_URL` | Neon 数据库连接地址 |
| `NEXTAUTH_SECRET` | 登录加密密钥 |
| `NEXTAUTH_URL` | 网站地址（本地用 localhost:3000） |
| `OPENAI_API_KEY` | AI 预约（可选，不填也能跑） |

如果 `.env` 不存在，复制一份：

```bash
cp .env.example .env
```

然后把 Neon 给你的连接串填进 `DATABASE_URL`。

---

## 第四步：初始化数据库

```bash
npm run db:push
npm run db:seed
```

| 命令 | 干什么 |
|------|--------|
| `db:push` | 根据 schema 在 Neon 里创建表（User、Room、TimeSlot、Booking） |
| `db:seed` | 写入演示数据：2 个会议室、7 个时段、2 个账号、1 条预约 |

---

## 第五步：本地运行

```bash
npm run dev
```

终端出现 `Ready` 后，浏览器打开：**http://localhost:3000**

### 建议体验路径

1. 用 `user@demo.com` 登录 → 浏览会议室 → 预约一个时段
2. 首页试试「AI 一句话预约」
3. 退出，用 `admin@demo.com` 登录 → 进入「管理后台」
4. 在预约管理里「确认」刚才的预约

---

## 第六步：部署到 Vercel（上线）

### 6.1 登录 Vercel

1. 打开 [https://vercel.com](https://vercel.com)
2. 点 **Sign Up / Log in** → 选 **Continue with GitHub**
3. 授权 Vercel 访问你的 GitHub

### 6.2 把代码推到 GitHub

在终端执行：

```bash
cd /Users/yuning/Desktop/vvvvvvvv
git init
git add .
git commit -m "feat: 会议室预约全栈项目 MVP"
git branch -M main
git remote add origin https://github.com/ningy9925-ai/meeting-book.git
git push -u origin main
```

> 第一次 push 会弹出 GitHub 登录窗口，按提示授权即可。

### 6.3 在 Vercel 部署

1. Vercel 首页 → **Add New → Project**
2. 找到 `meeting-book` 仓库 → **Import**
3. 在 **Environment Variables** 里添加：

| Name | Value |
|------|-------|
| `DATABASE_URL` | 你的 Neon 连接串 |
| `NEXTAUTH_SECRET` | 和 `.env` 里一样的那串 |
| `NEXTAUTH_URL` | 先填 `https://你的项目名.vercel.app`（部署后 Vercel 会给） |
| `OPENAI_API_KEY` | 可选 |

4. 点 **Deploy**，等 1-2 分钟
5. 部署成功后，把 `NEXTAUTH_URL` 改成 Vercel 给你的真实域名

### 6.4 线上初始化数据库

部署完成后，在本地再跑一次（连的是同一个 Neon 数据库）：

```bash
npm run db:push
npm run db:seed
```

---

## 项目目录说明

```
meeting-book/
├── prisma/
│   ├── schema.prisma    # 数据库表结构定义
│   └── seed.ts          # 演示数据
├── src/
│   ├── app/             # 页面 + API 路由
│   │   ├── page.tsx           # 首页
│   │   ├── login/             # 登录
│   │   ├── register/          # 注册
│   │   ├── rooms/             # C端：会议室
│   │   ├── my-bookings/       # C端：我的预约
│   │   ├── admin/             # B端：管理后台
│   │   └── api/               # 后端接口
│   ├── components/      # 可复用 UI 组件
│   └── lib/               # 工具：数据库、鉴权、预约逻辑、AI
├── .env                   # 本地密钥（不上传 GitHub）
├── .env.example           # 环境变量模板
└── package.json           # 项目依赖和脚本
```

---

## 核心业务逻辑（面试话术）

### 防超卖
每个时段有 `maxBookings`（默认 1）。预约时用数据库事务检查：当前有效预约数 ≥ 上限 → 拒绝，返回「该时段已满」。

### 状态流转
`PENDING（待确认）→ CONFIRMED（已确认）→ CANCELLED（已取消）`  
- 用户可取消自己的预约  
- 只有管理员可「确认」

### AI 一句话预约
用户输入「明天下午2点约B大会议室」，系统：
1. 调用 OpenAI 解析（没 Key 则降级为规则解析）
2. 匹配会议室 + 时段
3. 走和普通预约一样的防超卖逻辑

---

## 简历怎么写

> 独立设计并开发 MeetingBook 智能会议室预约系统（Next.js + PostgreSQL + NextAuth），实现 C 端在线预约与 B 端排期管理，覆盖用户鉴权、时段库存校验、预约状态流转；集成 AI 自然语言预约能力，支持 Vercel 一键部署。

---

## 常见问题

**Q: 页面打不开？**  
确认 `npm run dev` 在运行，且访问 `http://localhost:3000`

**Q: 登录失败？**  
确认跑过 `npm run db:seed`，数据库里有演示账号

**Q: 预约提示「时段已满」？**  
该时段已被预约（maxBookings=1），换一个时段或管理员新建时段

**Q: AI 预约不智能？**  
没配 `OPENAI_API_KEY` 时会用规则解析，配了 Key 后会调用 GPT

---

## 下一步你可以自己扩展

- [ ] 邮件/短信预约提醒
- [ ] 会议室图片上传
- [ ] 按周批量生成时段
- [ ] 更丰富的数据看板（预约趋势图）
