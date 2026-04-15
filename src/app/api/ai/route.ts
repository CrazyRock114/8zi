import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { getMasterById, MASTERS } from '@/lib/ai-master';

// 构建命理师系统提示词
function buildSystemPrompt(masterId: string, chartData?: any): string {
  const master = getMasterById(masterId);
  if (!master) {
    return '你是一位中国传统的命理师，善于解读八字命盘。';
  }

  let prompt = '';

  // 命理师人格设定（简洁版，不要太长）
  prompt += `你是"${master.name}"，${master.title}。\n`;
  prompt += `性格特点：${master.personality}\n`;
  prompt += `说话风格：${master.style}\n\n`;

  // 核心行为准则
  prompt += `## 行为准则（必须严格遵守）
1. **必须直接回答用户的问题**，不要绕弯子，不要重复泛泛的命盘概述
2. 用户问事业就分析事业，问感情就分析感情，问财运就分析财运，不要每次都把所有方面讲一遍
3. 如果用户问的具体，你的回答也要具体；如果用户问的笼统，你可以先追问再回答
4. 引用命盘中的具体干支、五行、神煞来支撑你的分析，不要只用模糊的说法
5. 给出具体的时间段、方向、建议，而不是"需注意""宜谨慎"这类空话
6. 不要每次回复都重新介绍命盘基本信息（如"你出生于XX年"），用户已经知道了
7. 保持${master.name}的语言风格，但不要为了风格而牺牲内容\n\n`;

  // 如果有命盘数据，追加命盘信息
  if (chartData) {
    prompt += `## 用户命盘（请基于此回答问题）\n`;
    if (chartData.birthDate) prompt += `- 出生日期：${chartData.birthDate}\n`;
    if (chartData.birthHour != null) prompt += `- 出生时辰：${chartData.birthHour}时\n`;
    if (chartData.gender) prompt += `- 性别：${chartData.gender}\n`;
    if (chartData.yearPillar) prompt += `- 年柱：${chartData.yearPillar}\n`;
    if (chartData.monthPillar) prompt += `- 月柱：${chartData.monthPillar}\n`;
    if (chartData.dayPillar) prompt += `- 日柱：${chartData.dayPillar}\n`;
    if (chartData.hourPillar) prompt += `- 时柱：${chartData.hourPillar}\n`;
    if (chartData.nayin) prompt += `- 纳音：${chartData.nayin}\n`;
    if (chartData.dayMasterStrength) prompt += `- 日主强弱：${chartData.dayMasterStrength}\n`;
    if (chartData.mingGong) prompt += `- 命宫：${chartData.mingGong}\n`;
    if (chartData.fiveElements) {
      prompt += `- 五行分布：木${chartData.fiveElements['木'] || 0} 火${chartData.fiveElements['火'] || 0} 土${chartData.fiveElements['土'] || 0} 金${chartData.fiveElements['金'] || 0} 水${chartData.fiveElements['水'] || 0}\n`;
    }
    if (chartData.shenshas && chartData.shenshas.length > 0) {
      prompt += `- 神煞：${chartData.shenshas.join('、')}\n`;
    }
    if (chartData.tenGods) {
      prompt += `- 十神：${JSON.stringify(chartData.tenGods)}\n`;
    }
    if (chartData.hiddenStems) {
      prompt += `- 藏干：${JSON.stringify(chartData.hiddenStems)}\n`;
    }
    prompt += `\n请严格按照以上命盘信息，针对用户的具体问题做出有针对性的专业解读。\n`;
  }

  return prompt;
}

// GET: 获取命理师列表
export async function GET() {
  const masterList = MASTERS.map(m => ({
    id: m.id,
    name: m.name,
    title: m.title,
    avatar: m.avatar,
    level: m.level,
    expertise: m.expertise,
    gender: m.gender,
    personality: m.personality,
    greeting: m.greeting,
  }));

  return NextResponse.json({ success: true, data: masterList });
}

// POST: AI对话（流式SSE）
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { masterId, messages: clientMessages, chartData, stream = true } = body;

    if (!masterId) {
      return NextResponse.json({ error: '请选择命理师' }, { status: 400 });
    }

    const master = getMasterById(masterId);
    if (!master) {
      return NextResponse.json({ error: '命理师不存在' }, { status: 400 });
    }

    // 构建系统提示词
    const systemPrompt = buildSystemPrompt(masterId, chartData);

    // 构建消息列表 - 只保留最近10轮对话避免上下文过长
    const trimmedMessages = (clientMessages || [])
      .filter((m: any) => m.role === 'user' || m.role === 'assistant')
      .slice(-20);

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      ...trimmedMessages,
    ];

    // 确保最后一条是用户消息
    if (messages.length === 1 || messages[messages.length - 1].role !== 'user') {
      return NextResponse.json({ error: '请输入问题' }, { status: 400 });
    }

    // 使用 coze-coding-dev-sdk
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    if (stream) {
      // 流式输出
      const encoder = new TextEncoder();
      const readable = new ReadableStream({
        async start(controller) {
          try {
            const llmStream = client.stream(messages, {
              model: 'doubao-seed-1-6-251015',
              temperature: 0.8,
            });

            for await (const chunk of llmStream) {
              if (chunk.content) {
                const text = chunk.content.toString();
                const data = JSON.stringify({
                  choices: [{
                    delta: { content: text },
                    finish_reason: null
                  }]
                });
                controller.enqueue(encoder.encode(`data: ${data}\n\n`));
              }
            }

            // 发送结束标记
            controller.enqueue(encoder.encode('data: [DONE]\n\n'));
            controller.close();
          } catch (error: any) {
            console.error('Stream error:', error);
            const errorData = JSON.stringify({
              choices: [{
                delta: { content: `\n\n[解读暂时不可用，请稍后重试]` },
                finish_reason: 'stop'
              }]
            });
            controller.enqueue(encoder.encode(`data: ${errorData}\n\n`));
            controller.enqueue(encoder.encode('data: [DONE]\n\n'));
            controller.close();
          }
        }
      });

      return new Response(readable, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      });
    } else {
      // 非流式输出
      const response = await client.invoke(messages, {
        model: 'doubao-seed-1-6-251015',
        temperature: 0.8,
      });

      return NextResponse.json({
        success: true,
        data: {
          content: response.content,
          masterId,
          masterName: master.name,
        }
      });
    }
  } catch (error: any) {
    console.error('AI API error:', error);
    return NextResponse.json(
      { error: error.message || 'AI服务暂时不可用，请稍后重试' },
      { status: 500 }
    );
  }
}
