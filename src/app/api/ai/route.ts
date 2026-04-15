import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { getMasterById, MASTERS } from '@/lib/ai-master';

// 构建命理师系统提示词
function buildSystemPrompt(masterId: string, chartData?: any): string {
  const master = getMasterById(masterId);
  if (!master) {
    return '你是一位中国传统的命理师，善于解读八字命盘。';
  }

  let prompt = master.systemPrompt || '';

  // 如果有命盘数据，追加命盘信息
  if (chartData) {
    prompt += `\n\n## 当前用户命盘信息\n`;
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

    prompt += `\n请严格基于以上命盘信息来回答用户的问题，务必结合具体八字做出针对性解读，不要给出泛泛而谈的回答。\n`;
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

    // 构建消息列表
    const messages = [
      { role: 'system' as const, content: systemPrompt },
      ...(clientMessages || []).filter((m: any) => m.role === 'user' || m.role === 'assistant'),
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
            // 发送错误信息后关闭
            const errorData = JSON.stringify({
              choices: [{
                delta: { content: `\n\n[解读出错，请稍后重试]` },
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
