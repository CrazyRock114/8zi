'use client';

import { useState, useEffect, useRef } from 'react';
import { MASTERS, type Master } from '@/lib/ai-master';

interface AIMasterPageProps {
  onBack: () => void;
  chartData?: {
    yearPillar: string;
    monthPillar: string;
    dayPillar: string;
    hourPillar: string;
    fiveElements: Record<string, number>;
    tenGods: string[];
    dayMasterStrength: string;
    mingGong: string;
    nayin: string;
  };
}

// 头像映射 - 使用新的logo作为默认
const masterImages: Record<string, string> = {
  '子平居士': '/master-ziqing-fantasy.jpeg',
  '灵犀真人': '/master-lingxi-fantasy.jpeg',
  '玄机散人': '/master-xuanji-fantasy.jpeg',
  '玉兮仙子': '/master-yuxi-fantasy.jpeg',
  '星辰圣女': '/master-xingchen-fantasy.jpeg',
  '天命大师': '/master-tianming-fantasy.jpeg'
};

export function AIMasterPage({ onBack, chartData }: AIMasterPageProps) {
  const [selectedMaster, setSelectedMaster] = useState<Master | null>(null);
  const [messages, setMessages] = useState<Array<{role: 'user' | 'assistant'; content: string}>>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 选择命理师并初始化对话
  const handleSelectMaster = (master: Master) => {
    setSelectedMaster(master);
    setMessages([]);
    setIsLoading(true);

    // 构建命盘信息
    const chartInfo = chartData 
      ? `年柱${chartData.yearPillar}、月柱${chartData.monthPillar}、日柱${chartData.dayPillar}、时柱${chartData.hourPillar}，五行分布：木${chartData.fiveElements['木']}、火${chartData.fiveElements['火']}、土${chartData.fiveElements['土']}、金${chartData.fiveElements['金']}、水${chartData.fiveElements['水']}，命局强弱：${chartData.dayMasterStrength}，纳音五行：${chartData.nayin}，命宫：${chartData.mingGong}`
      : '用户尚未录入命盘';

    const welcomeMessage = `${master.greeting}\n\n命盘信息：${chartInfo}\n\n请告诉我你的困惑，我将结合命盘为你指点迷津。`;
    
    setMessages([{ role: 'assistant', content: welcomeMessage }]);
    setIsLoading(false);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  // 发送消息
  const handleSendMessage = async () => {
    if (!input.trim() || !selectedMaster || isLoading) return;

    const userMessage = { role: 'user' as const, content: input };
    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'deepseek-chat',
          masterId: selectedMaster.id,
          messages: messages.map(m => ({ role: m.role, content: m.content })).concat([{ role: 'user', content: currentInput }]),
          chartData: chartData,
          stream: true
        })
      });

      if (response.ok && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullContent = '';
        let buffer = '';

        setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6).trim();
              if (data === '[DONE]') continue;
              try {
                const parsed = JSON.parse(data);
                if (parsed.choices?.[0]?.delta?.content) {
                  fullContent += parsed.choices[0].delta.content;
                  setMessages(prev => {
                    const updated = [...prev];
                    if (updated.length > 0) {
                      updated[updated.length - 1] = { role: 'assistant', content: fullContent };
                    }
                    return updated;
                  });
                }
              } catch (e) {}
            }
          }
        }
        
        if (!fullContent.trim()) {
          fullContent = generateFallbackResponse(selectedMaster.name, chartData, currentInput);
          setMessages(prev => {
            const updated = [...prev];
            if (updated.length > 0) {
              updated[updated.length - 1] = { role: 'assistant', content: fullContent };
            }
            return updated;
          });
        }
      } else {
        throw new Error('API error');
      }
    } catch (error) {
      const fallbackResponse = generateFallbackResponse(selectedMaster.name, chartData, input);
      setMessages(prev => [...prev, { role: 'assistant', content: fallbackResponse }]);
    } finally {
      setIsLoading(false);
    }
  };

  // 更长的备用回复（200-300字）
  const generateFallbackResponse = (masterName: string, chartData?: any, userQuestion?: string): string => {
    const dayStem = chartData?.dayPillar?.charAt(0) || '戊';
    const strengths = chartData?.fiveElements;
    
    const responses: Record<string, string> = {
      '子平居士': `施主，贫道已详观命盘。

${chartData ? `${chartData.yearPillar}年 ${chartData.monthPillar}月 ${chartData.dayPillar}日 ${chartData.hourPillar}时` : '八字待完善'}，日主${dayStem}，命局${chartData?.dayMasterStrength || '待定'}。

五行分布：${strengths ? `木${strengths['木']}、火${strengths['火']}、土${strengths['土']}、金${strengths['金']}、水${strengths['水']}` : '待完善'}。

依老道之见，论命当先观日主旺衰，再论格局成败。你所问之事，需结合大运流年方能定论。木火相生，土金相扶，方能化凶为吉。近期若有变动，宜在木火旺相之日行动，事半功倍。

施主若还有疑问，尽管问来，贫道必知无不言。`,

      '灵犀真人': `看你八字挺有意思的！

${chartData ? `${chartData.dayPillar}日主，${chartData.dayMasterStrength || '中和偏旺'}` : '命盘待完善'}` + `，五行分布：${strengths ? `木${strengths['木']}、火${strengths['火']}、土${strengths['土']}、金${strengths['金']}、水${strengths['水']}` : '待完善'}。

你是个很有想法的人呢！最近运气不错哦，可以试试新事物。根据你的命盘来看，最近在人际方面会有好消息。单身的可能会有桃花，已婚的要多注意沟通。木火旺的年份运势特别好，可以多把握。

有什么具体想问的？事业、感情、财运都可以聊聊，我帮你分析分析~`,

      '玄机散人': `吾观此局，关键在于变字。

${chartData ? `${chartData.yearPillar}年 ${chartData.monthPillar}月 ${chartData.dayPillar}日 ${chartData.hourPillar}时` : '八字待完善'}，日主${dayStem}，命局${chartData?.dayMasterStrength || '待定'}。

利：运势上升期，贵人运旺，宜把握时机 弊：注意口舌是非，谨言慎行。

变则通，通则久。你所问之事，正处于转折点。当断则断，不可犹豫。记住：风险与机遇并存，但你的命格足以驾驭。近期决策宜稳中求进，不可冒进。

想快速判断还是详细分析？吾为你指点迷津。`,

      '玉兮仙子': `仙子聆听你的心声~

${chartData ? `${chartData.yearPillar}年 ${chartData.monthPillar}月 ${chartData.dayPillar}日 ${chartData.hourPillar}时` : '八字待完善'}，看你命盘，姻缘宫${chartData?.mingGong || '待定'}。

五行分布：${strengths ? `木${strengths['木']}、火${strengths['火']}、土${strengths['土']}、金${strengths['金']}、水${strengths['水']}` : '待完善'}。${strengths?.['木'] && strengths?.['火'] ? '木火相生，情感方面比较丰富细腻。' : ''}

感情之事，急不得，也躲不过。近期若遇心仪之人，不妨主动一些。天赐良缘，往往就在一念之间。无论是友情还是爱情，都可能遇到特别的人。

相信自己，跟着心走，答案就在不远处~`,

      '星辰圣女': `星辰指引迷途~

${chartData ? `${chartData.yearPillar}年 ${chartData.monthPillar}月 ${chartData.dayPillar}日 ${chartData.hourPillar}时` : '八字待完善'}，你的命盘显示，近期将有重要转折。五行分布：${strengths ? `木${strengths['木']}、火${strengths['火']}、土${strengths['土']}、金${strengths['金']}、水${strengths['水']}` : '待完善'}。

不必惊慌，这是成长的一部分。星辰告诉你：跟随内心的声音，答案就在不远处。

星轨流转，命轮转启...我感应到你正处于一个重要的人生节点。过去的一切都在沉淀，未来正在向你招手。不要害怕改变，星辰会照亮你的道路。

人生的意义，不在于预知未来，而在于当下的每一个选择。`,

      '天命大师': `大哉此问，天命所归。

${chartData ? `${chartData.yearPillar}年 ${chartData.monthPillar}月 ${chartData.dayPillar}日 ${chartData.hourPillar}时` : '八字待完善'}，你这一生，注定不凡。五行分布：${strengths ? `木${strengths['木']}、火${strengths['火']}、土${strengths['土']}、金${strengths['金']}、水${strengths['水']}` : '待完善'}。

命中有贵人相助，当善加把握。大运将至，静待时机...天机所示，观你命盘，气象不凡。近日所做之决定，或将影响往后数年。

论命之道，在于把握时机，顺势而为。你所问之事，当从命局大势论断，再论细节。记住：天命不可违，人事当自强。

有什么想问的，尽管道来，吾必为你揭示命运真谛。`
    };

    return responses[masterName] || responses['子平居士'];
  };

  const quickQuestions = [
    '我的事业运势如何？',
    '近期财运走向？',
    '感情姻缘指点',
    '今年流年运势'
  ];

  return (
    <div 
      className="min-h-screen flex flex-col"
      style={{ background: 'linear-gradient(180deg, #faf6f0 0%, #f5ede3 100%)' }}
    >
      {/* 顶部导航 */}
      <header 
        className="sticky top-0 z-50 px-4 py-3 backdrop-blur-lg"
        style={{ 
          background: 'rgba(250, 246, 240, 0.95)',
          borderBottom: '1px solid rgba(184, 134, 11, 0.1)'
        }}
      >
        <div className="max-w-2xl mx-auto flex items-center">
          <button onClick={onBack} className="p-2 -ml-2 rounded-xl hover:bg-black/5">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="#5a4a3a">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="flex-1 text-center text-lg font-medium" style={{ color: '#3d3429' }}>
            {selectedMaster ? selectedMaster.name : 'AI命理师'}
          </h1>
          {selectedMaster ? (
            <button 
              onClick={() => setSelectedMaster(null)}
              className="p-2 -mr-2 rounded-xl hover:bg-black/5"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="#b8860b">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          ) : (
            <div className="w-10" />
          )}
        </div>
      </header>

      {selectedMaster ? (
        /* 对话界面 */
        <div className="flex-1 flex flex-col">
          {/* 命理师信息栏 */}
          <div 
            className="px-4 py-3"
            style={{ background: 'rgba(184, 134, 11, 0.05)' }}
          >
            <div className="max-w-2xl mx-auto flex items-center gap-3">
              <div className="relative">
                <img
                  src={masterImages[selectedMaster.name]}
                  alt={selectedMaster.name}
                  className="w-10 h-10 rounded-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                    (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                  }}
                />
                <div 
                  className="hidden w-10 h-10 rounded-full flex items-center justify-center text-xl"
                  style={{ background: 'linear-gradient(135deg, #9b2335 0%, #c41e3a 100%)' }}
                >
                  {selectedMaster.avatar}
                </div>
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium" style={{ color: '#3d3429' }}>
                  {selectedMaster.name}
                </div>
                <div className="text-xs" style={{ color: '#7a6f5d' }}>
                  {selectedMaster.expertise.slice(0, 2).join('、')}
                </div>
              </div>
              {chartData && (
                <span 
                  className="text-xs px-2 py-1 rounded-full"
                  style={{ 
                    background: 'rgba(91, 122, 100, 0.1)',
                    color: '#5d7a64'
                  }}
                >
                  命盘已同步
                </span>
              )}
            </div>
          </div>

          {/* 消息列表 */}
          <div className="flex-1 px-4 py-4 space-y-4 overflow-auto">
            <div className="max-w-2xl mx-auto">
              {messages.map((msg, i) => (
                <div 
                  key={i} 
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <img
                      src={masterImages[selectedMaster.name]}
                      alt={selectedMaster.name}
                      className="w-8 h-8 rounded-full object-cover mr-2 self-end flex-shrink-0"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  )}
                  <div 
                    className={`max-w-[85%] md:max-w-[75%] rounded-2xl px-4 py-3 ${
                      msg.role === 'user' ? 'rounded-br-md' : 'rounded-bl-md'
                    }`}
                    style={{
                      background: msg.role === 'user' 
                        ? 'linear-gradient(135deg, #9b2335 0%, #c41e3a 100%)'
                        : 'rgba(255, 255, 255, 0.95)',
                      color: msg.role === 'user' ? '#fff' : '#3d3429',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)'
                    }}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex justify-start">
                  <img
                    src={masterImages[selectedMaster.name]}
                    alt={selectedMaster.name}
                    className="w-8 h-8 rounded-full object-cover mr-2 self-end"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                  <div 
                    className="rounded-2xl rounded-bl-md px-4 py-3"
                    style={{ background: 'rgba(255, 255, 255, 0.95)' }}
                  >
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full animate-bounce" style={{ background: '#b8860b', animationDelay: '0ms' }} />
                      <div className="w-2 h-2 rounded-full animate-bounce" style={{ background: '#b8860b', animationDelay: '150ms' }} />
                      <div className="w-2 h-2 rounded-full animate-bounce" style={{ background: '#b8860b', animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* 快捷问题 */}
          {!messages.length && (
            <div className="px-4 pb-2 max-w-2xl mx-auto">
              <p className="text-xs mb-2" style={{ color: '#a89f8a' }}>快捷提问</p>
              <div className="flex flex-wrap gap-2">
                {quickQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(q)}
                    className="px-3 py-2 rounded-full text-sm"
                    style={{
                      background: 'rgba(255, 255, 255, 0.9)',
                      border: '1px solid rgba(184, 134, 11, 0.15)',
                      color: '#5a4a3a'
                    }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 输入框 */}
          <div 
            className="px-4 py-4"
            style={{ 
              background: 'rgba(255, 255, 255, 0.95)',
              borderTop: '1px solid rgba(184, 134, 11, 0.1)'
            }}
          >
            <div className="max-w-2xl mx-auto flex gap-3">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                placeholder="请输入您的问题..."
                className="flex-1 px-4 py-3 rounded-xl text-sm focus:outline-none"
                style={{ 
                  background: 'rgba(184, 134, 11, 0.05)',
                  border: '1px solid rgba(184, 134, 11, 0.15)',
                  color: '#3d3429'
                }}
                disabled={isLoading}
              />
              <button
                onClick={handleSendMessage}
                disabled={!input.trim() || isLoading}
                className="px-6 py-3 rounded-xl text-white font-medium disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #9b2335 0%, #c41e3a 100%)' }}
              >
                发送
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* 命理师列表 */
        <main className="flex-1 px-4 py-6 overflow-auto">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-6">
              <h2 className="text-xl font-medium mb-2" style={{ color: '#3d3429' }}>六位名师</h2>
              <p className="text-sm" style={{ color: '#7a6f5d' }}>各擅专长，为你指点迷津</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {MASTERS.map((master) => (
                <button
                  key={master.id}
                  onClick={() => handleSelectMaster(master)}
                  className="rounded-2xl p-4 text-center transition-all hover:scale-[1.02]"
                  style={{
                    background: 'rgba(255, 255, 255, 0.9)',
                    border: '1px solid rgba(184, 134, 11, 0.15)',
                    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.05)'
                  }}
                >
                  <div className="relative inline-block mb-3">
                    <img
                      src={masterImages[master.name]}
                      alt={master.name}
                      className="w-16 h-16 md:w-20 md:h-20 rounded-full object-cover mx-auto"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                        (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                      }}
                    />
                    <div 
                      className="hidden w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center text-3xl mx-auto"
                      style={{ background: 'linear-gradient(135deg, #9b2335 0%, #c41e3a 100%)' }}
                    >
                      {master.avatar}
                    </div>
                    <div 
                      className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs font-medium"
                      style={{
                        background: master.gender === 'female' ? '#f8e0e8' : '#e0e8f8',
                        color: master.gender === 'female' ? '#9b2335' : '#5a7a8a'
                      }}
                    >
                      {master.gender === 'female' ? '♀' : '♂'}
                    </div>
                  </div>
                  <h3 className="font-medium mb-1" style={{ color: '#3d3429' }}>{master.name}</h3>
                  <p className="text-xs mb-2" style={{ color: '#7a6f5d' }}>{master.expertise[0]}</p>
                  <span 
                    className="text-xs px-2 py-1 rounded-full"
                    style={{ 
                      background: master.levelOrder === 1 ? 'rgba(91, 122, 100, 0.1)' : 
                                 master.levelOrder === 2 ? 'rgba(90, 122, 138, 0.1)' :
                                 master.levelOrder === 3 ? 'rgba(184, 134, 11, 0.1)' : 'rgba(155, 35, 53, 0.1)',
                      color: master.levelOrder === 1 ? '#5d7a64' : 
                             master.levelOrder === 2 ? '#5a7a8a' :
                             master.levelOrder === 3 ? '#8a6508' : '#9b2335'
                    }}
                  >
                    {master.level}
                  </span>
                </button>
              ))}
            </div>

            <div 
              className="rounded-xl p-4 text-center mt-6"
              style={{ background: 'rgba(184, 134, 11, 0.05)' }}
            >
              <p className="text-xs" style={{ color: '#7a6f5d' }}>
                选择命理师后可进行多轮对话，结合命盘信息为你深度解读
              </p>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
