/**
 * AI 命理师对话 API（流式）
 * 使用 Deepseek 大模型
 */
import { NextRequest } from 'next/server';
import { getMasterList, getMaster, type MasterId } from '@/lib/ai-master';

export async function GET() {
  const masters = getMasterList();
  return Response.json({ success: true, data: masters });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { model, messages, stream, temperature, max_tokens } = body;

    // 获取系统提示中的命理师信息
    const systemMessage = messages.find((m: { role: string }) => m.role === 'system');
    const masterPrompt = systemMessage?.content || '';

    // 选择使用哪个命理师
    let masterName = '子平居士';
    if (masterPrompt.includes('灵犀真人')) masterName = '灵犀真人';
    else if (masterPrompt.includes('玄机散人')) masterName = '玄机散人';
    else if (masterPrompt.includes('天命大师')) masterName = '天命大师';

    // 调用 Deepseek API
    const apiKey = process.env.DEEPSEEK_API_KEY;
    
    if (!apiKey) {
      // 如果没有API Key，返回演示响应
      return generateDemoResponse(masterName);
    }

    // 构建Deepseek API请求
    const deepseekResponse = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model || 'deepseek-chat',
        messages: messages.map((m: { role: string; content: string }) => ({
          role: m.role,
          content: m.content,
        })),
        stream: stream !== false,
        temperature: temperature || 0.7,
        max_tokens: max_tokens || 500,
      }),
    });

    if (!deepseekResponse.ok) {
      console.error('Deepseek API error:', await deepseekResponse.text());
      return generateDemoResponse(masterName);
    }

    // 如果是流式响应
    if (stream !== false && deepseekResponse.body) {
      return new Response(deepseekResponse.body, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Transfer-Encoding': 'chunked',
          'Cache-Control': 'no-cache',
        },
      });
    }

    // 非流式响应
    const data = await deepseekResponse.json();
    return Response.json({ success: true, data: data.choices?.[0]?.message?.content });

  } catch (error) {
    console.error('AI chat error:', error);
    return new Response(
      JSON.stringify({ error: 'AI对话服务暂时不可用' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

/**
 * 生成演示响应（当没有API Key时）
 */
function generateDemoResponse(masterName: string): Response {
  const demoResponses: Record<string, string> = {
    '子平居士': `施主，贫道已观你命盘...

你日主戊土，生于巳月，火旺土相。木气虽盛，却非日主之敌。此命五行俱全，阴阳平衡，格局端正。

依老道之见，你近期的运势：

【事业】宜守成，不宜冒进。贵人方位在东南，可多往此方向走动。

【财运】正财稳定，偏财一般。理财宜稳不宜激进。

【感情】缘分已至，若已有伴侣，当珍惜眼前人。

施主若还有疑问，尽管问来。`,
    '灵犀真人': `哈喽！看你八字挺有意思的~

你是个很有想法的人呢！最近运气不错，可以试试新事物~

有什么具体想问的吗？事业、感情、财运都可以聊聊！`,
    '玄机散人': `嗯，看你这命局...

关键点：近两年变动较多，要把握机会。

利：35岁后运势上升
弊：今年注意口舌是非

想快速判断还是详细分析？`,
    '天命大师': `命遇之缘，妙不可言...

你这一生，注定不凡。命中有贵人相助，当善加把握。

大运将至，静待时机...
人生大事，当深思熟虑后再行。`,
  };

  const response = demoResponses[masterName] || demoResponses['子平居士'];

  // 返回流式响应
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      // 逐字输出，模拟打字机效果
      let index = 0;
      const interval = setInterval(() => {
        if (index < response.length) {
          controller.enqueue(encoder.encode(response[index]));
          index++;
        } else {
          clearInterval(interval);
          controller.close();
        }
      }, 30); // 30ms 一个字符
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Transfer-Encoding': 'chunked',
      'Cache-Control': 'no-cache',
    },
  });
}
