/**
 * AI 命理师对话 API（流式）
 */
import { NextRequest } from 'next/server';
import { MASTERS, getMasterById, type Master } from '@/lib/ai-master';

export async function GET() {
  return Response.json({ success: true, data: MASTERS });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { model, messages, masterId, chartData } = body;

    // 获取命理师信息
    let master: Master | undefined;
    if (masterId) {
      master = getMasterById(masterId);
    }
    
    if (!master) {
      const systemMsg = messages?.find((m: { role: string }) => m.role === 'system');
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
      return generateDemoResponse(masterName, chartData);
    }

    // 构建消息
    const systemPrompt = `${master?.systemPrompt || MASTERS[0].systemPrompt}\n\n命盘信息：${chartInfoStr}`;
    const allMessages = [
      { role: 'system', content: systemPrompt },
      ...(messages || []).filter((m: { role: string }) => m.role !== 'system')
    ];

    const deepseekResponse = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model || 'deepseek-chat',
        messages: allMessages,
        stream: true,
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!deepseekResponse.ok) {
      console.error('Deepseek API error:', await deepseekResponse.text());
      return generateDemoResponse(masterName, chartData);
    }

    // 流式响应
    if (deepseekResponse.body) {
      return new Response(deepseekResponse.body, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      });
    }

    return generateDemoResponse(masterName, chartData);

  } catch (error) {
    console.error('AI chat error:', error);
    return generateDemoResponse('子平居士', null);
  }
}

/**
 * 生成演示响应
 */
function generateDemoResponse(masterName: string, chartData?: any): Response {
  const dayStem = chartData?.dayPillar?.charAt(0) || '戊';
  
  const demoResponses: Record<string, string[]> = {
    '子平居士': [
      `施主，贫道已详观命盘。

${chartData ? `${chartData.yearPillar}年 ${chartData.monthPillar}月 ${chartData.dayPillar}日 ${chartData.hourPillar}时` : '八字待完善'}，日主${dayStem}，命局${chartData?.dayMasterStrength || '待定'}。

依老道之见，此问当从五行生克论断。木火相生，土金相扶，方能化凶为吉。

施主若要细论，还需告知所问何事，方能对症下药。`,
      `善哉此问。

汝命带${chartData?.tenGods?.[0] || '劫财'}，此乃机缘之兆。近来运势平稳，若能把握时机，事半功倍。

老道建议：多行善事，积累福报，命运自有转机。`
    ],
    '灵犀真人': [
      `看你八字挺有意思的！

${chartData ? `${chartData.dayPillar}日主，${chartData.dayMasterStrength || '中和偏旺'}` : '命盘待完善'}，你是个很有想法的人呢！

最近运气不错哦，可以试试新事物~ 有什么具体想问的尽管说！`,
      `嗯嗯，你问的问题我收到了~

根据你的命盘来看，最近在人际方面会有好消息。单身的可能会有桃花，已婚的要多注意沟通。

放轻松点，好运马上就来啦！`
    ],
    '玄机散人': [
      `关键点：近两年变动较多，要把握机会。

利：运势上升期，贵人运旺
弊：注意口舌是非

你的命局结构不错，关键在于时机。想快速判断还是详细分析？`,
      `吾观此局，关键在于一个字：变。

变则通，通则久。你所问之事，正处于转折点。当断则断，不可犹豫。

记住：风险与机遇并存，但你的命格足以驾驭。`
    ],
    '玉兮仙子': [
      `仙子聆听你的心声~

看你命盘，姻缘宫${chartData?.mingGong || '待定'}，桃花运尚可。感情之事，急不得，也躲不过。

近期若遇心仪之人，不妨主动一些。天赐良缘，往往就在一念之间。`,
      `缘分天定~

你的命盘显示，最近在人际关系方面会有新的发展。无论是友情还是爱情，都可能遇到特别的人。

相信自己，跟着心走，答案就在不远处。`
    ],
    '星辰圣女': [
      `星辰指引迷途~

你的命盘显示，近期将有重要转折。不必惊慌，这是成长的一部分。

星辰告诉你：跟随内心的声音，答案就在不远处。人生的意义，不在于预知未来，而在于当下的每一个选择。`,
      `星轨流转，命轮转启...

我感应到你正处于一个重要的人生节点。过去的一切都在沉淀，未来正在向你招手。

不要害怕改变，星辰会照亮你的道路。`
    ],
    '天命大师': [
      `大哉此问，天命所归。

你这一生，注定不凡。命中有贵人相助，当善加把握。

大运将至，静待时机...人生大事，当深思熟虑后再行。天命不可违，人事当自强。`,
      `天机所示...

观你命盘，气象不凡。近日所做之决定，或将影响往后数年。

记住：顺天应人，方能趋吉避凶。有什么想问的，尽管道来。`
    ]
  };

  const masterResponses = demoResponses[masterName] || demoResponses['子平居士'];
  const selectedResponse = masterResponses[Math.floor(Math.random() * masterResponses.length)];

  // 使用 SSE 格式返回流式响应
  const encoder = new TextEncoder();
  
  const stream = new ReadableStream({
    async start(controller) {
      // 逐字符发送，模拟打字机效果
      for (let i = 0; i < selectedResponse.length; i++) {
        const char = selectedResponse[i];
        const chunk = `data: ${JSON.stringify({ choices: [{ delta: { content: char } }] })}\n\n`;
        controller.enqueue(encoder.encode(chunk));
        // 随机延迟，模拟真人打字
        await new Promise(resolve => setTimeout(resolve, 20 + Math.random() * 30));
      }
      // 发送完成信号
      controller.enqueue(encoder.encode('data: [DONE]\n\n'));
      controller.close();
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
