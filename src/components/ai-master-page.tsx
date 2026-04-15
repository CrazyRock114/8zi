'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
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

// 仙气风格头像映射
const masterImagesFantasy: Record<string, string> = {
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

  // 滚动到底部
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

    // 先显示欢迎语
    const welcomeMessage = `${master.greeting}\n\n命盘信息：${chartInfo}\n\n请告诉我你的困惑，我将结合命盘为你指点迷津。`;
    
    setMessages([{ role: 'assistant', content: welcomeMessage }]);
    setIsLoading(false);

    // 自动聚焦输入框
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
      // 构建请求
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

        // 添加空消息占位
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
              } catch (e) {
                // 忽略解析错误
              }
            }
          }
        }
        
        // 如果没有收到任何内容，使用备用回复
        if (!fullContent.trim()) {
          fullContent = generateFallbackResponse(selectedMaster.name, chartData);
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
      // 使用备用回复
      const fallbackResponse = generateFallbackResponse(selectedMaster.name, chartData);
      setMessages(prev => [...prev, { role: 'assistant', content: fallbackResponse }]);
    } finally {
      setIsLoading(false);
    }
  };

  // 备用回复生成
  const generateFallbackResponse = (masterName: string, chartData?: any): string => {
    const dayStem = chartData?.dayPillar?.charAt(0) || '戊';
    const responses: Record<string, string[]> = {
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

    const masterResponses = responses[masterName] || responses['子平居士'];
    return masterResponses[Math.floor(Math.random() * masterResponses.length)];
  };

  const quickQuestions = [
    '我的事业运势如何？',
    '近期财运走向？',
    '感情姻缘指点',
    '今年流年运势'
  ];

  return (
    <div 
      className="min-h-screen flex flex-col mystical-bg relative"
    >
      {/* 顶部导航 */}
      <header 
        className="sticky top-0 z-50 px-6 py-4 glass-card mx-4 mt-4 rounded-2xl"
        style={{ backdropFilter: 'blur(20px)' }}
      >
        <div className="flex items-center">
          <button onClick={onBack} className="p-2 -ml-2 rounded-xl hover:bg-white/50 transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="#2d2a26">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="flex-1 text-center text-lg font-medium" style={{ color: '#2d2a26' }}>
            {selectedMaster ? selectedMaster.name : 'AI命理师'}
          </h1>
          {selectedMaster ? (
            <button 
              onClick={() => setSelectedMaster(null)}
              className="p-2 -mr-2 rounded-xl hover:bg-white/50 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="#d4a84b">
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
        <div className="flex-1 flex flex-col relative">
          {/* 命理师信息栏 */}
          <div 
            className="mx-4 mt-4 glass-card p-4 rounded-2xl"
            style={{ backdropFilter: 'blur(20px)' }}
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <img
                  src={masterImagesFantasy[selectedMaster.name]}
                  alt={selectedMaster.name}
                  className="w-12 h-12 rounded-full object-cover avatar-glow"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                    (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                  }}
                />
                <div 
                  className="hidden w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                  style={{ background: 'linear-gradient(135deg, #c41e3a 0%, #e85a6b 100%)' }}
                >
                  {selectedMaster.avatar}
                </div>
              </div>
              <div className="flex-1">
                <div className="font-medium" style={{ color: '#2d2a26' }}>
                  {selectedMaster.name}
                </div>
                <div className="text-xs" style={{ color: '#8b8578' }}>
                  {selectedMaster.expertise.slice(0, 2).join('、')}
                </div>
              </div>
              {chartData && (
                <span 
                  className="text-xs px-3 py-1 rounded-full tag-sage"
                >
                  命盘已同步
                </span>
              )}
            </div>
          </div>

          {/* 消息列表 */}
          <div className="flex-1 px-4 py-4 space-y-4 overflow-auto">
            {messages.map((msg, i) => (
              <div 
                key={i} 
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <img
                    src={masterImagesFantasy[selectedMaster.name]}
                    alt={selectedMaster.name}
                    className="w-8 h-8 rounded-full object-cover mr-2 self-end flex-shrink-0"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                )}
                <div 
                  className={`max-w-[80%] rounded-3xl px-5 py-3 ${
                    msg.role === 'user' 
                      ? 'rounded-br-md' 
                      : 'rounded-bl-md'
                  }`}
                  style={{
                    background: msg.role === 'user' 
                      ? 'linear-gradient(135deg, #c41e3a 0%, #e85a6b 100%)'
                      : 'rgba(255, 255, 255, 0.85)',
                    color: msg.role === 'user' ? '#fff' : '#2d2a26',
                    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.08)',
                    backdropFilter: 'blur(10px)'
                  }}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start">
                <img
                  src={masterImagesFantasy[selectedMaster.name]}
                  alt={selectedMaster.name}
                  className="w-8 h-8 rounded-full object-cover mr-2 self-end"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
                <div 
                  className="rounded-3xl rounded-bl-md px-5 py-3"
                  style={{ background: 'rgba(255, 255, 255, 0.85)', backdropFilter: 'blur(10px)' }}
                >
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full animate-bounce" style={{ background: '#d4a84b', animationDelay: '0ms' }} />
                    <div className="w-2 h-2 rounded-full animate-bounce" style={{ background: '#d4a84b', animationDelay: '150ms' }} />
                    <div className="w-2 h-2 rounded-full animate-bounce" style={{ background: '#d4a84b', animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* 快捷问题 */}
          {!messages.length && (
            <div className="px-4 pb-2">
              <p className="text-xs mb-2 ml-2" style={{ color: '#8b8578' }}>快捷提问</p>
              <div className="flex flex-wrap gap-2">
                {quickQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => { setInput(q); }}
                    className="px-4 py-2 rounded-full text-sm glass-card card-hover"
                    style={{ color: '#2d2a26' }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 输入框 */}
          <div 
            className="px-4 py-4 glass-card mx-4 mb-4 rounded-2xl"
            style={{ backdropFilter: 'blur(20px)' }}
          >
            <div className="flex gap-3">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                placeholder="请输入您的问题..."
                className="flex-1 input-mystical"
                disabled={isLoading}
              />
              <button
                onClick={handleSendMessage}
                disabled={!input.trim() || isLoading}
                className="px-6 py-3 cinnabar-glow text-white rounded-xl font-medium disabled:opacity-50"
              >
                发送
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* 命理师列表 */
        <main className="flex-1 px-4 py-6 space-y-6 overflow-auto">
          <div className="text-center mb-4">
            <h2 className="text-2xl font-medium mb-2 gradient-text">六位名师</h2>
            <p className="text-sm" style={{ color: '#8b8578' }}>各擅专长，为你指点迷津</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {MASTERS.map((master, idx) => (
              <button
                key={master.id}
                onClick={() => handleSelectMaster(master)}
                className="glass-card p-4 text-center card-hover"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <div className="relative inline-block mb-3">
                  <img
                    src={masterImagesFantasy[master.name]}
                    alt={master.name}
                    className="w-20 h-20 rounded-full object-cover avatar-glow mx-auto"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                      (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                  <div 
                    className="hidden w-20 h-20 rounded-full flex items-center justify-center text-3xl mx-auto"
                    style={{ background: 'linear-gradient(135deg, #c41e3a 0%, #e85a6b 100%)' }}
                  >
                    {master.avatar}
                  </div>
                  {/* 性别标识 */}
                  <div 
                    className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium"
                    style={{
                      background: master.gender === 'female' ? '#e8c0d0' : '#d8e8f8',
                      color: master.gender === 'female' ? '#c41e3a' : '#4a8ab0'
                    }}
                  >
                    {master.gender === 'female' ? '♀' : '♂'}
                  </div>
                </div>
                <h3 className="font-medium mb-1" style={{ color: '#2d2a26' }}>{master.name}</h3>
                <p className="text-xs mb-2" style={{ color: '#8b8578' }}>{master.expertise[0]}</p>
                <span 
                  className={`text-xs px-3 py-1 rounded-full ${
                    master.levelOrder === 1 ? 'tag-sage' : 
                    master.levelOrder === 2 ? 'tag-sky' :
                    master.levelOrder === 3 ? 'tag-gold' : 'tag-lavender'
                  }`}
                >
                  {master.level}
                </span>
              </button>
            ))}
          </div>

          {/* 底部提示 */}
          <div 
            className="glass-card p-4 rounded-2xl text-center"
          >
            <p className="text-xs" style={{ color: '#8b8578' }}>
              选择命理师后可进行多轮对话，结合命盘信息为你深度解读
            </p>
          </div>
        </main>
      )}
    </div>
  );
}
