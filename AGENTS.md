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

## 目录结构

```
src/
├── app/
│   ├── page.tsx              # 首页（闪屏+主页面）
│   ├── ai/page.tsx           # AI命理师对话页
│   ├── api/
│   │   ├── bazi/route.ts     # 八字排盘API
│   │   └── ai/route.ts       # AI对话API
│   └── globals.css            # 中国风主题样式
├── components/
│   ├── splash-screen.tsx      # 启动闪屏
│   ├── home-page.tsx          # 首页
│   ├── birth-input-page.tsx   # 生辰录入
│   ├── chart-display.tsx      # 命盘展示
│   └── ai-master-page.tsx    # AI命理师对话
└── lib/
    ├── bazi.ts                # 八字排盘算法
    └── ai-master.ts           # AI命理师定义
```

## 核心功能

### 1. 八字智能排盘
- 四柱八字计算（年柱、月柱、日柱、时柱）
- 五行分布分析
- 十神计算
- 神煞判断
- 命局强弱评估

### 2. AI命理师对话
- 4位不同风格的AI命理师
- 流式输出，打字机效果
- 结合命盘信息的个性化解读
- 多轮对话支持

### 3. 中国风UI设计
- 玄黑朱砂配色
- 金色点缀装饰
- 玻璃拟态效果
- 流畅动画过渡

## 开发命令

```bash
pnpm dev      # 开发环境
pnpm build    # 生产构建
pnpm lint     # 代码检查
```

## 环境变量

```env
DEEPSEEK_API_KEY=your_api_key  # Deepseek API密钥（可选，不提供则使用演示模式）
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
    "chart": { ... },
    "analysis": { ... }
  }
}
```

### POST /api/ai
AI命理师对话

```json
Request:
{
  "model": "deepseek-chat",
  "messages": [...],
  "stream": true
}
```

### GET /api/ai
获取AI命理师列表

## 八字算法说明

核心算法位于 `src/lib/bazi.ts`，包含：

- 天干地支定义与转换
- 五虎遁（五鼠遁）计算
- 十神关系映射
- 五行相生相克
- 纳音五行
- 大运流年计算（简化版）
- 神煞判断

## 注意事项

- 八字算法为简化版本，实际应用需根据具体需求调整
- AI对话在未配置API Key时使用演示模式
- 生产环境需配置合规免责声明
