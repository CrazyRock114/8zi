/**
 * AI 命理师对话 API（流式）
 * 使用 Deepseek 大模型
 */
import { NextRequest } from 'next/server';
import { MASTERS, getMasterById, type Master } from '@/lib/ai-master';

export async function GET() {
  const masters = MASTERS;
  return Response.json({ success: true, data: masters });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { model, messages, stream, temperature, max_tokens, masterId, chartData } = body;

    // 获取命理师信息
    let master: Master | undefined;
    if (masterId) {
      master = getMasterById(masterId);
    }
    
    if (!master) {
      // 尝试从消息中推断命理师
      const systemMsg = messages.find((m: { role: string }) => m.role === 'system');
      const content = systemMsg?.content || '';
      
      if (content.includes('子平居士')) master = getMasterById('ziping');
      else if (content.includes('灵犀真人')) master = getMasterById('lingxi');
      else if (content.includes('玄机散人')) master = getMasterById('xuanji');
      else if (content.includes('玉兮仙子')) master = getMasterById('yuxi');
      else if (content.includes('星辰圣女')) master = getMasterById('xingchen');
      else if (content.includes('天命大师')) master = getMasterById('tianming');
      else master = getMasterById('ziping');
    }

    const masterName = master?.name || '子平居士';

    // 构建命盘信息字符串
    let chartInfoStr = '用户尚未录入命盘';
    if (chartData) {
      chartInfoStr = `年柱${chartData.yearPillar}、月柱${chartData.monthPillar}、日柱${chartData.dayPillar}、时柱${chartData.hourPillar}`;
      if (chartData.fiveElements) {
        chartInfoStr += `，五行分布：木${chartData.fiveElements['木'] || 0}、火${chartData.fiveElements['火'] || 0}、土${chartData.fiveElements['土'] || 0}、金${chartData.fiveElements['金'] || 0}、水${chartData.fiveElements['水'] || 0}`;
      }
      if (chartData.dayMasterStrength) {
        chartInfoStr += `，命局强弱：${chartData.dayMasterStrength}`;
      }
      if (chartData.nayin) {
        chartInfoStr += `，纳音五行：${chartData.nayin}`;
      }
      if (chartData.mingGong) {
        chartInfoStr += `，命宫：${chartData.mingGong}`;
      }
    }

    // 调用 Deepseek API
    const apiKey = process.env.DEEPSEEK_API_KEY;
    
    if (!apiKey) {
      // 如果没有API Key，返回演示响应
      return generateDemoResponse(masterName, chartData);
    }

    // 构建带有系统提示的消息
    const systemPrompt = `${master?.systemPrompt || MASTERS[0].systemPrompt}

命盘信息：${chartInfoStr}

请根据命盘信息，结合命理师的人设特点，给出专业、温暖、有帮助的解读。`;

    const allMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.filter((m: { role: string }) => m.role !== 'system')
    ];

    // 构建Deepseek API请求
    const deepseekResponse = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model || 'deepseek-chat',
        messages: allMessages.map((m: { role: string; content: string }) => ({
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
      return generateDemoResponse(masterName, chartData);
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
function generateDemoResponse(masterName: string, chartData?: any): Response {
  // 根据命理师生成不同风格的演示回复
  const demoResponses: Record<string, { prefix: string; content: string }> = {
    '子平居士': {
      prefix: '善哉此问',
      content: `施主，贫道已观你命盘详情。

${chartData ? `年柱${chartData.yearPillar}、月柱${chartData.monthPillar}、日柱${chartData.dayPillar}、时柱${chartData.hourPillar}` : '八字信息待完善'}，此乃命局根基。

依老道之见，论命当先观日主旺衰，再论格局成败。你所问之事，需结合大运流年方能定论。

施主若还有疑问，尽管问来。`
    },
    '灵犀真人': {
      prefix: '你好呀',
      content: `看你八字挺有意思的！

${chartData ? `${chartData.dayPillar}日主，${chartData.dayMasterStrength || '中和'}` : '命盘待完善'}，你是个很有想法的人呢！

最近运气不错，可以试试新事物~有什么具体想问的吗？事业、感情、财运都可以聊聊！`
    },
    '玄机散人': {
      prefix: '吾观此局',
      content: `关键点：近两年变动较多，要把握机会。

利：运势上升期
弊：注意口舌是非

你的命局结构不错，关键在于时机。想快速判断还是详细分析？`
    },
    '玉兮仙子': {
      prefix: '仙子聆听',
      content: `缘分之事，最需耐心。

看你命盘，姻缘宫${chartData?.mingGong || '待定'}，桃花运尚可。感情之事，急不得，也躲不过。

近期若遇心仪之人，不妨主动一些。天赐良缘，往往就在一念之间。`
    },
    '星辰圣女': {
      prefix: '星辰指引',
      content: `命运如星轨，有迹可循。

你的命盘显示，近期将有重要转折。不必惊慌，这是成长的一部分。

星辰告诉你：跟随内心的声音，答案就在不远处。人生的意义，不在于预知未来，而在于当下的每一个选择。`
    },
    '天命大师': {
      prefix: '天命所示',
      content: `大哉此问。

你这一生，注定不凡。命中有贵人相助，当善加把握。

大运将至，静待时机...人生大事，当深思熟虑后再行。天命不可违，人事当自强。`
    }
  };

  const demo = demoResponses[masterName] || demoResponses['子平居士'];
  const fullResponse = `${demo.prefix}...\n\n${demo.content}`;

  // 返回流式响应
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      // 逐字输出，模拟打字机效果
      let index = 0;
      const interval = setInterval(() => {
        if (index < fullResponse.length) {
          controller.enqueue(encoder.encode(fullResponse[index]));
          index++;
        } else {
          clearInterval(interval);
          controller.close();
        }
      }, 25); // 25ms 一个字符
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
