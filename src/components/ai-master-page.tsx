'use client';

import { useState } from 'react';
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

export function AIMasterPage({ onBack, chartData }: AIMasterPageProps) {
  const [selectedMaster, setSelectedMaster] = useState<Master | null>(null);
  const [messages, setMessages] = useState<Array<{role: string; content: string}>>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSelectMaster = (master: Master) => {
    setSelectedMaster(master);
    setMessages([
      {
        role: 'assistant',
        content: `${master.greeting}\n\n命盘信息：${chartData ? 
          `${chartData.yearPillar}年 ${chartData.monthPillar}月 ${chartData.dayPillar}日 ${chartData.hourPillar}时` : 
          '尚未录入命盘'}`
      }
    ]);
  };

  const handleSendMessage = async () => {
    if (!input.trim() || !selectedMaster) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [
            {
              role: 'system',
              content: `${selectedMaster.systemPrompt}\n\n命盘信息：${chartData ? 
                `年柱${chartData.yearPillar}、月柱${chartData.monthPillar}、日柱${chartData.dayPillar}、时柱${chartData.hourPillar}，五行分布：${JSON.stringify(chartData.fiveElements)}，命局强弱：${chartData.dayMasterStrength}，纳音五行：${chartData.nayin}，` : 
                '用户尚未录入命盘'}`
            },
            ...messages,
            userMessage
          ],
          stream: true
        })
      });

      if (response.ok && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullContent = '';

        setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') continue;
              try {
                const parsed = JSON.parse(data);
                if (parsed.choices?.[0]?.delta?.content) {
                  fullContent += parsed.choices[0].delta.content;
                  setMessages(prev => {
                    const updated = [...prev];
                    updated[updated.length - 1] = { 
                      role: 'assistant', 
                      content: fullContent 
                    };
                    return updated;
                  });
                }
              } catch (e) {}
            }
          }
        }
      } else {
        throw new Error('API request failed');
      }
    } catch (error) {
      // 演示模式
      const demoResponses = [
        `善哉此问。观尔命盘，日主${chartData?.dayPillar.charAt(0) || '戊'}土厚重，需火来生扶。你所问之事，宜在木火旺相之日求之，事半功倍。`,
        `汝命带${chartData?.tenGods[0] || '劫财'}，此乃机缘之兆。凡事豫则立，不豫则废。吾观天机，此事成败在于三日内之抉择。`,
        `八字之中，五行流转。尔问之事，乃命中注定之考验。须知福祸相依，祸中藏福，静待时机可也。`
      ];
      const demoResponse = demoResponses[Math.floor(Math.random() * demoResponses.length)];
      setMessages(prev => [...prev, { role: 'assistant', content: demoResponse }]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickQuestions = selectedMaster ? [
    '我的事业运势如何？',
    '近期财运走向？',
    '感情姻缘指点',
    '今年流年运势'
  ] : [];

  const masterImages: Record<string, string> = {
    '子平居士': '/master-ziqing.png',
    '灵犀真人': '/master-lingxi.png',
    '玄机散人': '/master-xuanji.png',
    '玉兮仙子': '/master-yuxi.png',
    '星辰圣女': '/master-xingchen.png',
    '天命大师': '/master-tianming.png'
  };

  return (
    <div 
      className="min-h-screen flex flex-col"
      style={{ background: 'linear-gradient(180deg, #faf6f0 0%, #f5ede3 100%)' }}
    >
      {/* 顶部导航 */}
      <header 
        className="sticky top-0 z-50 px-6 py-4 flex items-center"
        style={{ 
          background: 'rgba(250, 246, 240, 0.95)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(184, 134, 11, 0.1)'
        }}
      >
        <button onClick={onBack} className="p-2 rounded-full hover:bg-black/5">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="#5a4a3a">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="flex-1 text-center text-lg font-medium" style={{ color: '#3d3429' }}>
          {selectedMaster ? selectedMaster.name : 'AI命理师'}
        </h1>
        {selectedMaster && (
          <button 
            onClick={() => setSelectedMaster(null)}
            className="p-2 rounded-full hover:bg-black/5"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="#b8860b">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        )}
      </header>

      {selectedMaster ? (
        /* 对话界面 */
        <div className="flex-1 flex flex-col">
          {/* 命理师信息栏 */}
          <div 
            className="px-6 py-3 flex items-center gap-3"
            style={{ background: 'rgba(184, 134, 11, 0.05)' }}
          >
            <img
              src={masterImages[selectedMaster.name] || ''}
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
            <div>
              <div className="text-sm font-medium" style={{ color: '#3d3429' }}>
                {selectedMaster.name}
              </div>
              <div className="text-xs" style={{ color: '#7a6f5d' }}>
                {selectedMaster.expertise}
              </div>
            </div>
          </div>

          {/* 快捷问题 */}
          {!messages.length && (
            <div className="px-6 py-4">
              <p className="text-xs mb-3" style={{ color: '#a89f8a' }}>快捷提问</p>
              <div className="flex flex-wrap gap-2">
                {quickQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => { setInput(q); handleSendMessage(); }}
                    className="px-3 py-2 rounded-full text-xs transition-all"
                    style={{
                      background: 'rgba(255, 255, 255, 0.9)',
                      border: '1px solid rgba(184, 134, 11, 0.2)',
                      color: '#7a6f5d'
                    }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 消息列表 */}
          <div className="flex-1 px-6 py-4 space-y-4 overflow-auto">
            {messages.map((msg, i) => (
              <div 
                key={i} 
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div 
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    msg.role === 'user' 
                      ? 'rounded-br-md' 
                      : 'rounded-bl-md'
                  }`}
                  style={{
                    background: msg.role === 'user' 
                      ? 'linear-gradient(135deg, #9b2335 0%, #c41e3a 100%)'
                      : 'rgba(255, 255, 255, 0.9)',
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
                <div 
                  className="rounded-2xl rounded-bl-md px-4 py-3"
                  style={{ background: 'rgba(255, 255, 255, 0.9)' }}
                >
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-[#b8860b] animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 rounded-full bg-[#b8860b] animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 rounded-full bg-[#b8860b] animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 输入框 */}
          <div 
            className="px-6 py-4 flex gap-3"
            style={{ 
              background: 'rgba(255, 255, 255, 0.95)',
              borderTop: '1px solid rgba(184, 134, 11, 0.1)'
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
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
      ) : (
        /* 命理师列表 */
        <main className="flex-1 px-6 py-6 space-y-6 overflow-auto">
          <div className="text-center mb-6">
            <h2 className="text-xl font-medium mb-2" style={{ color: '#3d3429' }}>命遇六位名师</h2>
            <p className="text-sm" style={{ color: '#7a6f5d' }}>各擅专长，为你指点迷津</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {MASTERS.map((master) => (
              <button
                key={master.id}
                onClick={() => handleSelectMaster(master)}
                className="rounded-2xl p-4 text-left transition-all hover:scale-[1.02]"
                style={{
                  background: 'rgba(255, 255, 255, 0.9)',
                  border: '1px solid rgba(184, 134, 11, 0.15)',
                  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.05)'
                }}
              >
                <div className="flex flex-col items-center text-center">
                  <img
                    src={masterImages[master.name] || ''}
                    alt={master.name}
                    className="w-16 h-16 rounded-full object-cover mb-3"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                      (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                  <div 
                    className="hidden w-16 h-16 rounded-full flex items-center justify-center text-3xl mb-3"
                    style={{ background: 'linear-gradient(135deg, #9b2335 0%, #c41e3a 100%)' }}
                  >
                    {master.avatar}
                  </div>
                  <h3 className="font-medium mb-1" style={{ color: '#3d3429' }}>{master.name}</h3>
                  <p className="text-xs mb-2" style={{ color: '#7a6f5d' }}>{master.expertise}</p>
                  <span 
                    className="text-xs px-2 py-1 rounded-full"
                    style={{ 
                      background: master.gender === 'male' ? 'rgba(91, 122, 100, 0.1)' : 'rgba(155, 35, 53, 0.1)',
                      color: master.gender === 'male' ? '#5d7a64' : '#9b2335'
                    }}
                  >
                    {master.gender === 'male' ? '乾' : '坤'}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* 底部提示 */}
          <div 
            className="rounded-xl p-4 text-center"
            style={{ background: 'rgba(184, 134, 11, 0.05)' }}
          >
            <p className="text-xs" style={{ color: '#7a6f5d' }}>
              💡 选择命理师后可进行多轮对话，结合命盘信息为你深度解读
            </p>
          </div>
        </main>
      )}
    </div>
  );
}
