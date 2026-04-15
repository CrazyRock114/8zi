'use client';

import { useState, useRef, useEffect } from 'react';
import { AI_MASTERS, type MasterId } from '@/lib/ai-master';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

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

const QUICK_QUESTIONS = [
  { label: '💼 事业走向', text: '我的事业运势如何？有什么建议？' },
  { label: '❤️ 感情姻缘', text: '我的感情运势怎么样？' },
  { label: '💰 财富财运', text: '我最近的财运如何？' },
  { label: '🌟 今日运势', text: '今天我的运势如何？' },
];

export function AIMasterPage({ onBack, chartData }: AIMasterPageProps) {
  const [selectedMaster, setSelectedMaster] = useState<MasterId>('ziping');
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showMasterList, setShowMasterList] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const master = AI_MASTERS[selectedMaster];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSelectMaster = (masterId: MasterId) => {
    setSelectedMaster(masterId);
    setShowMasterList(false);
    
    // 添加欢迎消息
    const welcomeMessage: Message = {
      id: Date.now().toString(),
      role: 'assistant',
      content: getWelcomeMessage(masterId),
      timestamp: new Date(),
    };
    setMessages([welcomeMessage]);
  };

  const getWelcomeMessage = (masterId: MasterId): string => {
    const messages: Record<MasterId, string> = {
      ziping: '施主，贫道已观你命盘。日主戊土，生于巳月，火旺土相。你的命局中，木气虽盛，却非日主之敌。不知施主此番前来，有何疑惑？可问：事业走向 / 感情姻缘 / 财运起伏',
      lingxi: '你好呀！很高兴为你解读命盘~ 看你八字很有趣呢！最近有什么想了解的吗？事业、感情、财运都可以聊聊~',
      xuanji: '有什么抉择难题？直说，我给你分析。',
      tianming: '命遇之缘，妙不可言。施主既已至此，当是有缘之人。愿闻其详，共探天机。',
    };
    return messages[masterId];
  };

  const handleSendMessage = async (messageText?: string) => {
    const text = messageText || inputMessage.trim();
    if (!text || isTyping) return;

    // 添加用户消息
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    try {
      // 调用API
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          masterId: selectedMaster,
          message: text,
          baziContext: chartData,
          history: messages.slice(-10).map(m => ({ role: m.role, content: m.content })),
        }),
      });

      if (!response.ok) {
        throw new Error('API request failed');
      }

      // 处理流式响应
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantContent = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          assistantContent += chunk;
          
          // 更新消息显示
          setMessages(prev => {
            const lastMsg = prev[prev.length - 1];
            if (lastMsg?.role === 'assistant') {
              return [...prev.slice(0, -1), { ...lastMsg, content: assistantContent }];
            } else {
              return [...prev, {
                id: (Date.now() + 1).toString(),
                role: 'assistant' as const,
                content: assistantContent,
                timestamp: new Date(),
              }];
            }
          });
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      // 添加错误消息
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '命遇此刻略有感应不畅，请稍后再试。',
        timestamp: new Date(),
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // 命理师选择页面
  if (showMasterList) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] text-[#e8e0d0]">
        <header className="sticky top-0 z-50 glass-mystic px-6 py-4 flex items-center">
          <button onClick={onBack} className="text-[#a89f8a] hover:text-[#d4af37]">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="flex-1 text-center text-lg font-medium">选择命理师</h1>
          <div className="w-6" />
        </header>

        <main className="p-6 space-y-6">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-medium text-[#d4af37] mb-2">✧ 选择你的命理师 ✧</h2>
            <p className="text-sm text-[#a89f8a]">每位命理师都有独特的风格和专长</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {(Object.entries(AI_MASTERS) as [MasterId, typeof AI_MASTERS[MasterId]][]).map(([id, m]) => (
              <button
                key={id}
                onClick={() => handleSelectMaster(id)}
                className="glass-mystic rounded-2xl p-4 text-left hover:border-[#d4af37]/40 transition-all border border-transparent"
              >
                <div className="text-4xl mb-3">{m.avatar}</div>
                <div className="font-medium text-[#d4af37] mb-1">{m.name}</div>
                <div className="text-xs text-[#a89f8a] mb-2">{m.title}</div>
                <div className="inline-block px-2 py-0.5 bg-[#d4af37]/10 text-[#d4af37] text-xs rounded">
                  {m.level}
                </div>
              </button>
            ))}
          </div>

          {chartData && (
            <div className="glass-mystic rounded-xl p-4 border border-[#d4af37]/20">
              <div className="text-sm text-[#a89f8a] mb-2">当前命盘</div>
              <div className="text-lg text-[#d4af37] tracking-widest">
                {chartData.yearPillar} · {chartData.monthPillar} · {chartData.dayPillar} · {chartData.hourPillar}
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  // 对话页面
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#e8e0d0] flex flex-col">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-50 glass-mystic px-4 py-3 flex items-center gap-3">
        <button onClick={() => setShowMasterList(true)} className="text-[#a89f8a] hover:text-[#d4af37]">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex items-center gap-3 flex-1">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#d4af37] to-[#c41e3a] flex items-center justify-center text-xl">
            {master.avatar}
          </div>
          <div>
            <div className="font-medium text-[#d4af37]">{master.name}</div>
            <div className="text-xs text-[#a89f8a]">{master.title}</div>
          </div>
        </div>
      </header>

      {/* 消息列表 */}
      <main className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                message.role === 'user'
                  ? 'bg-[#c41e3a]/80 text-white rounded-br-sm'
                  : 'glass-mystic rounded-bl-sm'
              }`}
            >
              <p className="whitespace-pre-wrap text-sm leading-relaxed">
                {message.content}
              </p>
              <p className={`text-xs mt-2 ${
                message.role === 'user' ? 'text-white/60' : 'text-[#a89f8a]'
              }`}>
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}

        {/* 打字指示器 */}
        {isTyping && (
          <div className="flex justify-start">
            <div className="glass-mystic rounded-2xl rounded-bl-sm px-4 py-3">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-[#d4af37] rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 快捷问题 */}
        {messages.length === 1 && !isTyping && (
          <div className="space-y-2">
            <p className="text-xs text-[#a89f8a] text-center">快捷提问</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q.label}
                  onClick={() => handleSendMessage(q.text)}
                  className="px-3 py-1.5 bg-[#1a1a2e] text-[#d4af37] text-xs rounded-full hover:bg-[#d4af37]/10 transition-colors"
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </main>

      {/* 输入区域 */}
      <div className="p-4 border-t border-[#d4af37]/10">
        <div className="flex gap-2">
          <textarea
            ref={inputRef}
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入你的问题..."
            className="flex-1 bg-[#1a1a2e] border border-[#d4af37]/20 rounded-xl px-4 py-3 text-[#e8e0d0] placeholder-[#a89f8a] resize-none focus:outline-none focus:border-[#d4af37]/50"
            rows={1}
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputMessage.trim() || isTyping}
            className="px-6 py-3 cinnabar-glow text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
        <p className="text-xs text-[#a89f8a] text-center mt-2">
          AI回复仅供参考，不构成命运判定
        </p>
      </div>
    </div>
  );
}
