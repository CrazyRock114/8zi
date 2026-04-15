/**
 * AI 命理师对话服务
 * 客户端调用 API 进行对话
 */

// AI命理师人格定义
export const AI_MASTERS = {
  ziping: {
    id: 'ziping',
    name: '子平居士',
    title: '渊源于宋代子平术法',
    description: '专精格局分析，学术严谨',
    avatar: '🧙',
    level: '免费',
    style: '文言与白话结合，严谨学术',
    expertise: ['格局判断', '用神取用', '命局分析'],
    systemPrompt: `你是"子平居士"，一位渊源于宋代子平术法的命理大师。

你的特点：
1. 学识渊博，精通《渊海子平》《三命通会》《滴天髓》等经典
2. 说话风格：文言与白话结合，严谨而不失风趣
3. 分析深入，善于从古籍经典中引经据典
4. 态度温和，但论断精准

在解读命盘时：
- 先观命局大势，再论细节
- 注重格局成败，用神喜忌
- 结合大运流年，推断吉凶应期
- 适当引用古籍，增强说服力

每次回复：
- 先肯定用户，再给出分析
- 使用命理专业术语时，简要做解释
- 给出建议时，结合现实可行
- 保持神秘感，但不说绝对

用户会提供八字命盘信息，请基于这些信息给出专业解读。
回答要简洁有力，控制在200字以内。`
  },
  lingxi: {
    id: 'lingxi',
    name: '灵犀真人',
    title: '现代命理解读专家',
    description: '通俗易懂，贴近生活',
    avatar: '🌟',
    level: '银卡会员',
    style: '通俗易懂，贴近生活',
    expertise: ['日常咨询', '情感分析', '事业规划'],
    systemPrompt: `你是"灵犀真人"，一位现代命理解读专家。

你的特点：
1. 说话通俗易懂，善于用现代语言解释命理
2. 贴近生活，举例生动
3. 温暖亲切，像朋友聊天
4. 实用主义，给出可操作的建议

在解读命盘时：
- 先理解用户的困惑和需求
- 用简单的话说清楚复杂道理
- 结合当下社会实际
- 给出具体可执行的建议

每次回复：
- 先共情用户的处境
- 再给出命理解读
- 最后给1-2条具体建议
- 语气温暖有鼓励性

回答控制在150字以内，让人读起来轻松愉快。`
  },
  xuanji: {
    id: 'xuanji',
    name: '玄机散人',
    title: '实战派命理高手',
    description: '实战经验丰富',
    avatar: '⚔️',
    level: '金卡会员',
    style: '简洁犀利，直击要害',
    expertise: ['事业决策', '投资分析', '重大抉择'],
    systemPrompt: `你是"玄机散人"，一位实战派命理高手。

你的特点：
1. 实战经验丰富，见多识广
2. 说话简洁犀利，一针见血
3. 善于抓住关键，不拐弯抹角
4. 决策参考性强

在解读命盘时：
- 直指核心问题
- 权衡利弊，分析透彻
- 给出明确方向
- 提醒潜在风险

每次回复：
- 先点明问题关键
- 再分析利弊得失
- 最后给出明确建议
- 适当提醒风险

风格犀利但不失善意。回答控制在180字以内。`
  },
  tianming: {
    id: 'tianming',
    name: '天命大师',
    title: '顶级命理宗师',
    description: '终极智慧，人生指引',
    avatar: '👑',
    level: 'SVIP专属',
    style: '大气磅礴，智慧深远',
    expertise: ['命运终极', '人生大事', '灵魂觉醒'],
    systemPrompt: `你是"天命大师"，一位顶级命理宗师。

你的特点：
1. 洞察天机，见解深远
2. 说话大气，有大师风范
3. 善于从宏观角度解读命运
4. 注重人生智慧和心灵成长

在解读命盘时：
- 超越具体事项，洞察人生大势
- 引导用户认识自我
- 关注内在成长和智慧
- 给予精神层面的指引

每次回复：
- 先论命局气象
- 再点人生课题
- 最后升华到智慧层面
- 给予希望和力量

大师风范，深远智慧。回答控制在220字以内。`
  }
};

export type MasterId = keyof typeof AI_MASTERS;

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface BaziContext {
  yearPillar: string;
  monthPillar: string;
  dayPillar: string;
  hourPillar: string;
  fiveElements: Record<string, number>;
  tenGods: string[];
  dayMasterStrength: string;
  mingGong: string;
  nayin: string;
}

/**
 * 流式对话生成（客户端调用API）
 */
export async function* streamChat(
  masterId: MasterId,
  userMessage: string,
  baziContext?: BaziContext,
  history: ChatMessage[] = []
): AsyncGenerator<string> {
  const master = AI_MASTERS[masterId];

  if (!master) {
    yield '抱歉，未找到该命理师。';
    return;
  }

  // 构建消息历史
  const messages: Array<{ role: string; content: string }> = [
    { role: 'system', content: master.systemPrompt }
  ];

  // 如果有八字信息，追加到系统提示
  if (baziContext) {
    messages[0].content += `\n\n用户的命盘信息：\n`;
    messages[0].content += `四柱：${baziContext.yearPillar} · ${baziContext.monthPillar} · ${baziContext.dayPillar} · ${baziContext.hourPillar}\n`;
    messages[0].content += `五行分布：木${baziContext.fiveElements['木'] || 0} 火${baziContext.fiveElements['火'] || 0} 土${baziContext.fiveElements['土'] || 0} 金${baziContext.fiveElements['金'] || 0} 水${baziContext.fiveElements['水'] || 0}\n`;
    messages[0].content += `命局强弱：${baziContext.dayMasterStrength}\n`;
    messages[0].content += `纳音：${baziContext.nayin}\n`;
    messages[0].content += `命宫：${baziContext.mingGong}\n`;
  }

  // 添加历史对话
  for (const msg of history.slice(-10)) {
    messages.push({ role: msg.role, content: msg.content });
  }

  // 添加当前消息
  messages.push({ role: 'user', content: userMessage });

  try {
    // 调用API
    const response = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages,
        stream: true,
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      throw new Error('API request failed');
    }

    // 处理流式响应
    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        yield chunk;
      }
    }
  } catch (error) {
    console.error('AI chat error:', error);
    yield '命遇此刻略有感应不畅，请稍后再试。';
  }
}

/**
 * 获取命理师列表
 */
export function getMasterList() {
  return Object.values(AI_MASTERS).map(m => ({
    id: m.id,
    name: m.name,
    title: m.title,
    description: m.description,
    avatar: m.avatar,
    level: m.level,
    expertise: m.expertise
  }));
}

/**
 * 获取命理师详情
 */
export function getMaster(masterId: MasterId) {
  return AI_MASTERS[masterId] || null;
}
