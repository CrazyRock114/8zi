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
  preSelectedMaster?: string;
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

export function AIMasterPage({ onBack, chartData, preSelectedMaster }: AIMasterPageProps) {
  const [selectedMaster, setSelectedMaster] = useState<Master | null>(null);
  const [messages, setMessages] = useState<Array<{role: 'user' | 'assistant'; content: string}>>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const hasAutoSelected = useRef(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 自动选择预选的命理师
  useEffect(() => {
    if (preSelectedMaster && !hasAutoSelected.current) {
      const master = MASTERS.find(m => m.id === preSelectedMaster);
      if (master) {
        hasAutoSelected.current = true;
        handleSelectMaster(master);
      }
    }
  }, [preSelectedMaster]);

  const handleSelectMaster = (master: Master) => {
    setSelectedMaster(master);
    setMessages([]);
    setIsLoading(true);

    const chartInfo = chartData 
      ? `年柱${chartData.yearPillar}、月柱${chartData.monthPillar}、日柱${chartData.dayPillar}、时柱${chartData.hourPillar}，五行分布：木${chartData.fiveElements['木']}、火${chartData.fiveElements['火']}、土${chartData.fiveElements['土']}、金${chartData.fiveElements['金']}、水${chartData.fiveElements['水']}，命局强弱：${chartData.dayMasterStrength}，纳音五行：${chartData.nayin}，命宫：${chartData.mingGong}`
      : '用户尚未录入命盘';

    const welcomeMessage = `${master.greeting}\n\n命盘信息：${chartInfo}\n\n请告诉我你的困惑，我将结合命盘为你指点迷津。`;
    
    setMessages([{ role: 'assistant', content: welcomeMessage }]);
    setIsLoading(false);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleSendMessage = async () => {
    if (!input.trim() || !selectedMaster || isLoading) return;

    const userMessage = { role: 'user' as const, content: input };
    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsLoading(true);

    // 开始流式输出，先显示间断性说明
    const introPhrases = [
      '观君命盘，',
      '细细思量...',
      '吾已心中有数，',
      '请君静听...'
    ];
    
    let introIndex = 0;
    let introContent = '';
    
    // 先输出间断性介绍
    setMessages(prev => [...prev, { role: 'assistant', content: '' }]);
    
    const introInterval = setInterval(() => {
      if (introIndex < introPhrases.length) {
        introContent += introPhrases[introIndex];
        setMessages(prev => {
          const updated = [...prev];
          if (updated.length > 0) {
            updated[updated.length - 1] = { role: 'assistant', content: introContent };
          }
          return updated;
        });
        introIndex++;
      } else {
        clearInterval(introInterval);
      }
    }, 400);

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

        // 等待间断性说明完成后开始主内容
        await new Promise(resolve => setTimeout(resolve, introPhrases.length * 400 + 200));
        clearInterval(introInterval);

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
                      updated[updated.length - 1] = { role: 'assistant', content: introContent + fullContent };
                    }
                    return updated;
                  });
                }
              } catch (e) {}
            }
          }
        }
        
        if (!fullContent.trim()) {
          fullContent = generateFallbackResponse(selectedMaster.name, chartData);
          setMessages(prev => {
            const updated = [...prev];
            if (updated.length > 0) {
              updated[updated.length - 1] = { role: 'assistant', content: introContent + fullContent };
            }
            return updated;
          });
        }
      } else {
        throw new Error('API error');
      }
    } catch (error) {
      const fallbackResponse = generateFallbackResponse(selectedMaster.name, chartData);
      setMessages(prev => {
        const updated = [...prev];
        if (updated.length > 0) {
          updated[updated.length - 1] = { role: 'assistant', content: introContent + fallbackResponse };
        }
        return updated;
      });
    } finally {
      setIsLoading(false);
    }
  };

  const generateFallbackResponse = (masterName: string, chartData?: any): string => {
    const dayStem = chartData?.dayPillar?.charAt(0) || '戊';
    return `善哉此问。观尔命盘，日主${dayStem}土厚重，需火来生扶。你所问之事，吾已心中有数，请细细道来...\n\n由于篇幅所限，请针对具体问题提问，吾当为你详细解读。`;
  };

  const quickQuestions = [
    '我的事业运势如何？',
    '近期财运走向？',
    '感情姻缘指点',
    '今年流年运势'
  ];

  return (
    <div className="min-h-screen flex flex-col mystical-bg relative">
      {/* 顶部导航 */}
      <header 
        className="sticky top-0 z-50 glass-card mx-4 mt-4"
      >
        <div className="flex items-center">
          <button onClick={onBack} className="p-2 -ml-2 rounded-xl hover:bg-white/50 transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="#2d2a26">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="flex-1 text-center text-base font-medium" style={{ color: '#2d2a26' }}>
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
          <div className="mx-5 mt-4 glass-card">
            <div className="flex items-center gap-3">
              <div className="relative flex-shrink-0">
                <img
                  src={masterImagesFantasy[selectedMaster.name]}
                  alt={selectedMaster.name}
                  className="w-11 h-11 rounded-full object-cover avatar-glow"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                    (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                  }}
                />
                <div 
                  className="hidden w-11 h-11 rounded-full flex items-center justify-center text-xl"
                  style={{ background: 'linear-gradient(135deg, #c41e3a 0%, #e85a6b 100%)' }}
                >
                  {selectedMaster.avatar}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm" style={{ color: '#2d2a26' }}>
                  {selectedMaster.name}
                </div>
                <div className="text-xs truncate" style={{ color: '#8b8578' }}>
                  {selectedMaster.expertise.slice(0, 2).join('、')}
                </div>
              </div>
              {chartData && (
                <span className="text-xs px-3 py-1 rounded-full tag-sage flex-shrink-0">
                  命盘已同步
                </span>
              )}
            </div>
          </div>

          {/* 消息列表 - 增加左右padding */}
          <div className="flex-1 px-5 py-4 space-y-4 overflow-auto">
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
                  className={`max-w-[82%] rounded-2xl px-4 py-3 ${
                    msg.role === 'user' ? 'rounded-br-md' : 'rounded-bl-md'
                  }`}
                  style={{
                    background: msg.role === 'user' 
                      ? 'linear-gradient(135deg, #c41e3a 0%, #e85a6b 100%)'
                      : 'rgba(255, 255, 255, 0.9)',
                    color: msg.role === 'user' ? '#fff' : '#2d2a26',
                    boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
                    backdropFilter: 'blur(10px)'
                  }}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ lineHeight: '1.75' }}>{msg.content}</p>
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
                <div className="rounded-2xl rounded-bl-md px-4 py-3 bg-white/90 backdrop-blur-sm">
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
            <div className="px-5 pb-3">
              <p className="text-xs mb-2 ml-1" style={{ color: '#8b8578' }}>快捷提问</p>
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
          <div className="px-5 mb-4 glass-card">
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
                className="px-5 py-3 cinnabar-glow text-white rounded-xl font-medium disabled:opacity-50 flex-shrink-0 text-sm"
              >
                发送
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* 命理师列表 - 增加左右padding */
        <main className="flex-1 px-5 py-6 space-y-5 overflow-auto">
          <div className="text-center mb-4">
            <h2 className="text-xl font-medium mb-2 gradient-text">六位名师</h2>
            <p className="text-sm" style={{ color: '#8b8578' }}>各擅专长，为你指点迷津</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {MASTERS.map((master, idx) => (
              <button
                key={master.id}
                onClick={() => handleSelectMaster(master)}
                className="glass-card p-4 text-center card-hover"
                style={{ animationDelay: `${idx * 0.08}s` }}
              >
                <div className="relative inline-block mb-3">
                  <img
                    src={masterImagesFantasy[master.name]}
                    alt={master.name}
                    className="w-16 h-16 rounded-full object-cover avatar-glow mx-auto"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                      (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                  <div 
                    className="hidden w-16 h-16 rounded-full flex items-center justify-center text-2xl mx-auto"
                    style={{ background: 'linear-gradient(135deg, #c41e3a 0%, #e85a6b 100%)' }}
                  >
                    {master.avatar}
                  </div>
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
                <h3 className="font-medium text-sm mb-1" style={{ color: '#2d2a26' }}>{master.name}</h3>
                <p className="text-xs mb-2" style={{ color: '#8b8578' }}>{master.expertise[0]}</p>
                <span 
                  className={`text-xs px-3 py-1 rounded-full inline-block ${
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
          <div className="glass-card p-4 rounded-2xl text-center">
            <p className="text-xs" style={{ color: '#8b8578' }}>
              选择命理师后可进行多轮对话，结合命盘信息为你深度解读
            </p>
          </div>
        </main>
      )}
    </div>
  );
}
