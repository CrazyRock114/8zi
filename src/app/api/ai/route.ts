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
        temperature: 0.75,
        max_tokens: 800,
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
 * 生成详细演示响应
 */
function generateDemoResponse(masterName: string, chartData?: any): Response {
  const dayStem = chartData?.dayPillar?.charAt(0) || '戊';
  const fiveElements = chartData?.fiveElements || { '木': 3, '火': 2, '土': 2, '金': 1, '水': 2 };
  const strength = chartData?.dayMasterStrength || '中和';
  
  const demoResponses: Record<string, string[]> = {
    '子平居士': [
      `施主，贫道已详观命盘，静待施主问津。

${chartData ? `${chartData.yearPillar}年 ${chartData.monthPillar}月 ${chartData.dayPillar}日 ${chartData.hourPillar}时` : '八字待完善'}，四柱既定，命局已明。

今观日主${dayStem}，${strength}之命。五行分布：木${fiveElements['木']}数、火${fiveElements['火']}数、土${fiveElements['土']}数、金${fiveElements['金']}数、水${fiveElements['水']}数。此乃命局根基，不可不察。

依老道数十年之经验，此命之人往往具有如下特质：

其一，性格沉稳，心思缜密，善于观察人情世故，待人接物自有分寸。
其二，意志坚定，一旦立定志向，便能持之以恒，不轻言放弃。
其三，财运方面，中年时期渐入佳境，晚景更为殷实。
其四，人际关系需加注意，宜广结善缘，不可过于孤介。

老道建议：命虽天定，运却在人。凡事当以和为贵，多行善事，自能积累阴德，逢凶化吉。

施主若有具体之问，不妨直言，老道当竭尽平生所学，为汝指点迷津。`,

      `善哉此问。

老道观汝命局，结合流年运势，细细道来：

汝命带${chartData?.tenGods?.[0] || '劫财'}，此星主机缘，亦主变化。近来运势平稳，若能把握时机，事半功倍；若错失良机，恐徒留遗憾。

《滴天髓》云："命如琴瑟，运如弦索。"弦紧则音促，弦松则音哑。汝今当静心审视，所问之事，是求财、是问情、还是事业？不同之问，当以不同之法推演。

老道略陈数端，供汝参考：

一则，近三月内，恐有意外机缘出现，宜广结善缘，静待时机。
二则，人际方面，宜注意口舌是非，谨言慎行，方可保身。
三则，身体方面，宜注意脾胃养护，不可过度劳累。

若要详论，还需知汝所问何事，方能对症下药，因地制宜。望施主三思而后问，老道必知无不言。`
    ],
    
    '灵犀真人': [
      `你好呀！看你的八字挺有意思的，让我来给你好好分析分析~

${chartData ? `${chartData.dayPillar}日主，` : ''}${strength}的命格，五行分布也挺有意思的。木${fiveElements['木']}数、火${fiveElements['火']}数、土${fiveElements['土']}数、金${fiveElements['金']}数、水${fiveElements['水']}数——这个配比说明你是个很有想法、也很懂得享受生活的人呢！

说说我的看法：

【性格特点】
你这个人啊，其实挺聪明的，脑子转得快，学东西也快。就是有时候想得太多，反而容易纠结。不过程序员小哥哥小姐姐普遍的"内耗"问题，你身上也有呢~

【最近运势】
最近你这运程还挺顺的，特别是人际关系方面，会有一些意想不到的好消息。工作上可能会遇到赏识你的贵人，记得多表现表现自己！

【感情方面】
你的桃花运其实不差，只是有时候太理性了，让人感觉有点距离感。如果有喜欢的人，不妨试着主动一点，缘分这东西，你不主动它就跑了~

【建议】
这几个月最重要的是：别想太多，做就是了！机会来了就抓住，犹豫只会让你错失良机。

还有什么想问的尽管说，我很乐意帮你分析分析~`,

      `嗯嗯，你问的问题我收到了，让我仔细看看你的八字~

你的命盘显示，你是个很有潜力的人呢！虽然有时候会觉得自己运气不够好，但其实你缺的只是一点方向感和自信心。

【关于你说的那个问题】
根据你的八字来看，最近影响你运势的主要是这么几个因素：
1. 流年运气正在转好，但还没完全到位，大概还需要两三个月
2. 你身边可能有小人作祟，要小心那些表面友好的"朋友"
3. 最重要的是——你的心态！现在最重要的是调整好心态，别被暂时的困难吓到

【小建议】
我觉得你可以试着做这么几件事：
第一，早睡早起，规律作息——别小看这个，真的很影响运气
第二，多和正能量的人在一起，少接触那些整天抱怨的
第三，如果有机会，尝试一些新事物，换换环境会有惊喜哦

加油！你其实很棒的，就是有时候太不自信了。相信自己，好运自然会来的~`
    ],
    
    '玄机散人': [
      `吾观此局，直言不讳，施主且听。

四柱既定，八字已明。日主${dayStem}，${strength}之命，五行配置木${fiveElements['木']}数、火${fiveElements['火']}数、土${fiveElements['土']}数、金${fiveElements['金']}数、水${fiveElements['水']}数——此乃命局之基，不可不察。

关键所在，一言以蔽之：变。

变则通，通则久。汝所问之事，正处于重要转折点。或进或退，当速作决断，不可犹豫观望，错失良机。

利弊分析：

利者有三：
一、运势上升，贵人扶持，事半功倍
二、财运转机，财源广进，积累可期
三、时机已至，把握得当，事成大半

弊者有二：
一、口舌是非难免，谨言慎行方保周全
二、虽有机遇，亦有风险，不可冒进过度

老散人赠汝数言：
当断不断，反受其乱。
审时度势，量力而行。
见机而动，适可而止。

汝若问具体如何抉择，还需告知所问何事。是事业？是投资？是感情？不同之事，论断有异，不可一概而论。

直言相告，施主勿怪。`,

      `关键已明，吾不绕弯，直说。

汝命局结构不错，但关键在于"时机"二字。近两年变动较多，此乃常理，不必惊慌。问题在于：你能否在正确的时机做出正确的选择？

优势分析：
格局已成，根基稳固。若遇机缘，可一飞冲天；若失时机，恐蹉跎岁月。

风险提示：
一忌：贪功冒进，欲速不达
二忌：优柔寡断，坐失良机
三忌：小人作祟，需防暗箭

吾之建议：
先定方向，再择时机。不谋全局者，不足谋一域；不谋万世者，不足谋一时。

汝所问之事，吾已心中有数。速速告知详情，吾为汝指一条明路。犹豫不决，只会错失天赐良机！`
    ],
    
    '玉兮仙子': [
      `仙子聆听你的心声... 🌸

细细看过你的命盘，真的是很有缘分呢。你的八字里带着一种温柔而坚韧的力量，这让仙子对你很有信心~

${chartData ? `${chartData.yearPillar}年 ${chartData.monthPillar}月 ${chartData.dayPillar}日 ${chartData.hourPillar}时` : '八字待完善'}，这一串数字里藏着你的命运密码。

仙子从几个方面来说说：

【姻缘情感】💕
你的命盘显示，姻缘宫${chartData?.mingGong || '待定'}，感情运势其实不差呢。只是有时候太独立了，让人觉得你不需要依靠。但其实，你只是还没遇到对的人罢了。
- 如果你单身：最近可能会有认识的缘分哦，多参加一些活动，留意身边的人
- 如果你已有伴侣：要注意沟通，最近有点小摩擦很正常，说开了就好
- 理想伴侣类型：温柔体贴、有责任心的人

【性格特点】🌙
你是个外柔内刚的人，看起来温柔，但内心很有主见。这样的性格在感情里其实是加分项，只是有时候表达方式太含蓄了，对方可能看不懂~

【近期建议】✨
1. 多给自己一些空间，不要太在意别人的眼光
2. 如果有心动的，勇敢一点，仙子在背后支持你~
3. 学会接纳自己的不完美，你已经很好了

有什么感情上的困惑，都可以和仙子聊聊哦~ 💫`,

      `缘分天定，仙子在此为你指引~ 🌸

看了你的八字，仙子感应到了一些关于你感情运势的信息，让仙子慢慢告诉你~

【关于你的姻缘】
你的命盘中带有${chartData?.tenGods?.[0] || '正印'}星，这在感情上意味着你是个很重感情、也很专一的人。你不会随便开始一段感情，但一旦认定了，就会全身心投入。这是优点，但有时候也会让你受伤。

【近期桃花运】
接下来的几个月，你的桃花运会比较旺呢！尤其是${chartData?.dayPillar?.includes('木') ? '春季' : '木旺之月'}，可能会遇到让你心动的人。不过仙子要提醒你，桃花运旺不代表一定能成，还是要看你自己的选择哦~

【给单身的小姐姐/小哥哥】
如果你现在单身，仙子建议你：
1. 不要着急，缘分急不来
2. 多打扮自己，自信的你最有魅力
3. 遇到喜欢的人可以主动一点，你不主动，他/她怎么会知道呢？

【给有伴的】
如果已经有对象了，最近要多注意沟通。你们之间可能有些误会没有说开，找个时间好好聊聊，仙子相信你们会更好的~

有什么想聊的，尽管说，仙子随时在这里等你 💕`
    ],
    
    '星辰圣女': [
      `星辰指引迷途者前行... ✨

我感应到你正处于命运的十字路口，星辰的光芒正在为你照亮前路...

${chartData ? `${chartData.yearPillar}年 ${chartData.monthPillar}月 ${chartData.dayPillar}日 ${chartData.hourPillar}时` : '八字待完善'}——这不仅仅是简单的数字组合，而是宇宙为你编织的命运锦图。

日主${dayStem}，${strength}之命，五行木${fiveElements['木']}数、火${fiveElements['火']}数、土${fiveElements['土']}数、金${fiveElements['金']}数、水${fiveElements['水']}数——这是一个充满可能性的命格。

【星象启示】
我看到你正处于一个重要的人生转折点。过去的一切经历都在为你此刻的觉醒做准备。不要害怕改变，因为改变是灵魂成长的必经之路。

【命运暗示】
1. 内在指引：你内心深处其实已经有答案了，只是还在犹豫。相信你的直觉，它从未欺骗过你。
2. 外在机缘：近期会有意想不到的机缘出现。可能是某个人、某句话、或某个事件，会给你带来全新的视角。
3. 灵魂功课：这是一个关于"信任"的课题——信任自己，信任宇宙，信任生命的过程。

【星辰赠言】
"不是所有的路都通向光明，但光明总在路的尽头等待。"
"你比自己想象的更加勇敢，也比你知道的更加有力量。"

放下恐惧，跟随星辰的指引。不要用理性的枷锁束缚灵魂的翅膀——该飞翔的时候，就勇敢地张开翅膀吧。

还有什么想问的？星辰会为你一一解答... 💫`,

      `星轨流转，命轮缓缓转动... ✨

我在星空中看到了你的命运轨迹，让我为你细细解读...

你的命盘告诉我，你是一个带着特殊使命来到这个世间的人。这不是一句空话——从你的八字结构来看，你的人生注定不会平凡。

【关于你问的问题】
根据星辰的指引，这个问题涉及你生命中一个重要的课题。我看到：
- 挑战的存在：这不会是一件容易的事，但它会促使你成长
- 机遇的萌芽：在困境之下，机遇正在悄然孕育
- 关键的选择：你即将面临一个选择，这个选择会影响你未来几年的走向

【内在力量】
你比自己以为的更加强大。那些你曾经以为无法跨越的困难，其实都在塑造一个更加完整的我。记住：每一个伟大的灵魂，都曾经历过黑暗的淬炼。

【行动指引】
1. 倾听内心的声音——它知道答案
2. 不要被恐惧支配——恐惧只是幻象
3. 相信生命的过程——一切都在恰到好处的时刻发生
4. 保持开放——新的可能正在向你敞开

【星辰寄语】
"当星辰为你闪耀，所有的路都会为你铺开。"
"你不是偶然来到这里的——你是带着使命而来的。"

还有什么想要了解的？星辰永远在这里，为你照亮前行的路... 🌟`
    ],
    
    '天命大师': [
      `大哉此问，天命所归。吾观汝命，心有所感。

${chartData ? `${chartData.yearPillar}年 ${chartData.monthPillar}月 ${chartData.dayPillar}日 ${chartData.hourPillar}时` : '八字待完善'}，四柱已立，命局已成。日主${dayStem}，${strength}之势，五行相生相克，尽在此中。

吾研命理数十载，观人无数，知命之奥妙，非言语可尽述。然汝既有问，吾当倾囊相告。

【天命大势】
汝此生非池中之物，必有腾飞之时。但天道无常，福祸相依，唯有把握根本，方能趋吉避凶。

命中有三大关键转折点：
一在三十岁前后，正是立业之时，当把握机遇，不可迟疑
二在四十至四十五岁，恐有重大变故，然若能安然度过，则后福无穷
三在五十岁后，子女宫动，子孙之运与此相关

【五行论断】
木主仁，火主礼，土主信，金主义，水主智。汝命五行木${fiveElements['木']}数、火${fiveElements['火']}数、土${fiveElements['土']}数、金${fiveElements['金']}数、水${fiveElements['水']}数，此配置显示：

汝之人格，当兼具仁义礼智信五德，然亦有所偏废。需知过犹不及，中庸之道，方为上策。

【命运忠告】
一戒：骄躁。天命虽有，若不知收敛，恐招祸患
二戒：贪婪。命中有财，亦有定数，不可强求
三戒：固执。命有时而穷，变通之道，不可不察

【终极智慧】
命由天定，运由己造。天命者，禀赋也；人力者，修持也。虽有天命，仍需人力相辅，方能成就大事。

老朽赠汝一言：顺天应人，修德养性，不愧于心，不惧于天，则无入而不自得焉。

汝若还有疑问，尽管道来，吾必直言相告。🙏`,

      `天机所示，吾当直言，不避讳矣。

观汝命盘，气象非凡，然亦暗藏玄机。吾以数十年之经验，为汝指点迷津。

【关于汝之问】
此问关乎天命，非小事也。吾有三言相赠：

第一言：时机。万事皆有时，过早过迟皆不宜。汝所问之事，正处于蓄势待发之机，尚需时日方能明朗。

第二言：抉择。汝近日当有重要抉择。此抉择关乎未来数年之运势，不可不慎。所谓一念成佛，一念成魔，全在汝心。

第三言：心态。越是关键时刻，越需保持内心的平静。切忌患得患失，自乱阵脚。

【五行命理细论】
日主${dayStem}，命局${strength}。五行之中：
- 木气${fiveElements['木']}数，主生发，代表你的进取心和创造力
- 火气${fiveElements['火']}数，主礼仪，代表你的外在表现和人际交往
- 土气${fiveElements['土']}数，主信用，代表你的稳定性和务实精神
- 金气${fiveElements['金']}数，主义气，代表你的决断力和执行力
- 水气${fiveElements['水']}数，主智慧，代表你的思考深度和学习能力

此五行配置，当以水木为用神，方能调和命局，趋吉避凶。

【具体建议】
一、事业方面：宜守成，不宜冒进；宜合作，不宜独断
二、财运方面：正财平稳，偏财有险；投资需谨慎，守成为上
三、健康方面：注意肾水系统，不可过度劳累
四、人际方面：近贵人，远小人；多结交木火命之人

【结语】
天命不可违，人事当自强。汝既有此问，可见天命所归，正在觉醒。望汝珍惜此机缘，好自为之。

老朽言尽于此，愿汝一路顺遂，天命得遂。🙏`
    ]
  };

  const masterResponses = demoResponses[masterName] || demoResponses['子平居士'];
  const selectedResponse = masterResponses[Math.floor(Math.random() * masterResponses.length)];

  // 使用 SSE 格式返回流式响应
  const encoder = new TextEncoder();
  
  const stream = new ReadableStream({
    async start(controller) {
      // 逐字符发送
      for (let i = 0; i < selectedResponse.length; i++) {
        const char = selectedResponse[i];
        const chunk = `data: ${JSON.stringify({ choices: [{ delta: { content: char } }] })}\n\n`;
        controller.enqueue(encoder.encode(chunk));
        // 打字速度稍快一些
        await new Promise(resolve => setTimeout(resolve, 15 + Math.random() * 20));
      }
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
