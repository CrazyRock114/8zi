# 命遇 - 八字算命应用

## 项目概述

一款融合AI命理师的中国风八字解读平台，以专业排盘为基础，以AI对话为桥梁，帮助用户在命运困惑中找到方向与力量。

## 技术栈

- **Framework**: Next.js 16 (App Router)
- **Core**: React 19
- **Language**: TypeScript 5
- **UI 组件**: shadcn/ui
- **Styling**: Tailwind CSS 4
- **AI**: Deepseek (支持流式对话)
- **Database**: Supabase (用户管理、命盘存储)
- **Auth**: Supabase Auth

## 目录结构

```
src/
├── app/
│   ├── page.tsx              # 首页（闪屏+主页面）
│   ├── auth/page.tsx         # 登录/注册页
│   ├── ai/page.tsx           # AI命理师对话页
│   ├── academy/page.tsx      # 命理百科（科普知识）
│   ├── profile/page.tsx       # 我的（用户中心）
│   ├── api/
│   │   ├── bazi/route.ts     # 八字排盘API
│   │   └── ai/route.ts       # AI对话API
│   └── globals.css           # 中国风主题样式
├── components/
│   ├── splash-screen.tsx      # 启动闪屏
│   ├── home-page.tsx          # 首页
│   ├── birth-input-page.tsx   # 生辰录入
│   ├── chart-display.tsx      # 命盘展示
│   └── ai-master-page.tsx     # AI命理师对话
├── lib/
│   ├── bazi.ts                # 八字排盘算法
│   ├── ai-master.ts            # AI命理师定义
│   └── supabase.ts            # Supabase 客户端
└── storage/
    └── database/
        └── shared/
            └── schema.ts      # 数据库 Schema 定义
```

## 核心功能

### 1. 八字智能排盘
- 四柱八字计算（年柱、月柱、日柱、时柱）
- 五行分布分析
- 十神计算
- 神煞判断
- 命局强弱评估
- 纳音五行、藏干分析

### 2. AI命理师对话（6位）
| 命理师 | 性别 | 等级 | 专长 |
|--------|------|------|------|
| 子平居士 | 男 | 免费 | 格局判断、用神取用、命局分析 |
| 灵犀真人 | 男 | 银卡 | 日常咨询、情感分析、事业规划 |
| 玄机散人 | 男 | 金卡 | 事业决策、投资分析、重大抉择 |
| 玉兮仙子 | 女 | 银卡 | 姻缘测算、情感分析、桃花运势 |
| 星辰圣女 | 女 | SVIP | 星象解读、命运启示、灵魂指引 |
| 天命大师 | 男 | SVIP | 命运终极、人生大事、灵魂觉醒 |

- 流式输出，打字机效果
- 结合命盘信息的个性化解读
- 多轮对话支持

### 3. 中国风UI设计（温暖典雅风格）
- **配色方案**：
  - 朱砂红：`#9b2335`（主色调）
  - 古金色：`#b8860b`（点缀）
  - 宣纸白：`#faf6f0`（背景）
  - 深褐：`#3d3429`（正文）
  - 暖灰：`#7a6f5d`（辅助）
- 温暖渐变背景
- 玻璃拟态卡片
- 流畅动画过渡

### 4. 命理百科
- 八字原理介绍
- 五行学说详解
- 十神体系解读
- 大运流年概念
- 命遇专业性说明

### 5. 用户中心
- 会员等级展示（free/silver/gold/svip）
- 命盘收藏管理
- 咨询记录查看
- 积分系统
- 登录/注册功能

## 数据库表

### user_profiles
用户资料表，关联 auth.users

| 字段 | 类型 | 说明 |
|------|------|------|
| id | varchar | 主键，关联 auth.users.id |
| email | varchar | 邮箱，唯一 |
| name | varchar | 昵称 |
| avatar_url | varchar | 头像URL |
| member_level | varchar | 会员等级 |
| points | integer | 积分余额 |
| member_expire_at | timestamp | 会员过期时间 |

### user_charts
命盘表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | serial | 主键 |
| user_id | varchar | 用户ID |
| name | varchar | 命盘名称 |
| birth_date | varchar | 出生日期 |
| birth_hour | integer | 出生时辰 |
| gender | varchar | 性别 |
| year_pillar ~ hour_branch | varchar | 四柱八字 |
| five_elements | jsonb | 五行分布 |
| ... | | 其他分析字段 |

### consult_records
咨询记录表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | serial | 主键 |
| user_id | varchar | 用户ID |
| chart_id | integer | 关联命盘ID |
| master_id | varchar | 命理师ID |
| user_message | text | 用户提问 |
| assistant_message | text | AI回复 |
| created_at | timestamp | 创建时间 |

## 开发命令

```bash
pnpm dev      # 开发环境（端口5000）
pnpm build    # 生产构建
pnpm lint     # 代码检查
pnpm ts-check # 类型检查
```

## 环境变量

```env
DEEPSEEK_API_KEY=your_api_key  # Deepseek API密钥（可选，不提供则使用演示模式）
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url  # Supabase URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key  # Supabase Anon Key
```

## API 接口

### POST /api/bazi
计算八字排盘

```json
Request:
{
  "birthDate": "1995-06-15",
  "birthHour": 7,
  "gender": "男"
}

Response:
{
  "success": true,
  "data": {
    "chart": {
      "yearPillar": "乙亥",
      "monthPillar": "乙未",
      "dayPillar": "己亥",
      "hourPillar": "丁辰"
      // ...
    }
  }
}
```

### GET /api/ai
获取AI命理师列表

### POST /api/ai
AI命理师对话（流式SSE）

## 八字算法说明

核心算法位于 `src/lib/bazi.ts`，包含：

- 天干地支定义与转换（十天干、十二地支）
- 五虎遁（年干推月干）
- 五鼠遁（时干推日干）
- 十神关系映射
- 五行相生相克
- 纳音五行查询
- 藏干分析
- 神煞判断（桃花、驿马、华盖等）
- 命局强弱评估

## 会员体系

| 等级 | 价格 | 权益 |
|------|------|------|
| 免费 | ¥0 | 基础排盘、基础命理师 |
| 银卡 | ¥99/年 | 无限对话、高级命理师 |
| 金卡 | ¥299/年 | 所有权益+专属解读报告 |
| SVIP | ¥599/年 | 全解锁+顶级命理师 |

## 注意事项

- 八字算法为简化版本，实际应用需根据具体需求调整
- AI对话在未配置API Key时使用演示模式
- 生产环境需配置合规免责声明
