'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface HomePageProps {
  onStartCalculate: () => void;
  onViewExisting?: () => void;
  savedChart?: SavedChartData | null;
}

interface SavedChartData {
  id: string;
  name: string;
  yearPillar: string;
  monthPillar: string;
  dayPillar: string;
  hourPillar: string;
  birthDate: string;
  chart?: any;
}

export function HomePage({ onStartCalculate, onViewExisting, savedChart }: HomePageProps) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleStartCalculate = () => {
    onStartCalculate();
  };

  const handleViewExisting = () => {
    if (savedChart && onViewExisting) {
      onViewExisting();
    }
  };

  const handleAIChat = () => {
    router.push('/ai');
  };

  return (
    <div className="min-h-screen mystical-bg relative overflow-hidden">
      {/* 粒子效果 */}
      <div className="particles">
        {[...Array(10)].map((_, i) => (
          <div
            key={i}
            className="particle"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 15}s`,
              animationDuration: `${15 + Math.random() * 10}s`,
              width: `${2 + Math.random() * 3}px`,
              height: `${2 + Math.random() * 3}px`,
              background: i % 3 === 0 ? '#d4a84b' : i % 3 === 1 ? '#c41e3a' : '#e8c0d0'
            }}
          />
        ))}
      </div>

      {/* 装饰光晕 */}
      <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full opacity-15" 
        style={{ background: 'radial-gradient(circle, rgba(212, 168, 75, 0.35) 0%, transparent 70%)' }} />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full opacity-12" 
        style={{ background: 'radial-gradient(circle, rgba(196, 30, 58, 0.25) 0%, transparent 70%)' }} />

      {/* 主内容 - 响应式容器 */}
      <main className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 py-12">
        <div className="w-full max-w-md">
          {/* Logo区域 */}
          <div className={`text-center mb-10 ${mounted ? 'animate-fade-in-up' : 'opacity-0'}`}>
            {/* 简洁Logo - 图片+文字，无重复信息 */}
            <div className="relative inline-block mb-5">
              <img 
                src="/logo-simple.jpeg" 
                alt="命遇" 
                className="w-24 h-24 mx-auto logo-glow"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="none" stroke="%23d4a84b" stroke-width="2"/><path d="M30 50 Q50 20 70 50 Q50 80 30 50" fill="none" stroke="%23c41e3a" stroke-width="1.5"/></svg>';
                }}
              />
            </div>
            
            <h1 className="text-3xl font-semibold mb-2 gradient-text tracking-wide">
              命遇
            </h1>
            <p className="text-sm" style={{ color: '#8b8578' }}>
              遇见命中注定的自己
            </p>
          </div>

          {/* 今日运势卡片 */}
          <div 
            className={`glass-card p-5 mb-6 card-hover ${mounted ? 'animate-fade-in-up' : 'opacity-0'}`}
            style={{ animationDelay: '0.15s' }}
          >
            <div className="flex items-center gap-3 mb-3">
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, #c41e3a 0%, #e85a6b 100%)' }}
              >
                ✨
              </div>
              <div className="min-w-0">
                <div className="text-sm font-medium" style={{ color: '#2d2a26' }}>今日运势</div>
                <div className="text-xs" style={{ color: '#8b8578' }}>癸卯年 · 甲寅月 · 壬戌日</div>
              </div>
            </div>
            <div 
              className="rounded-xl p-4 text-center"
              style={{ background: 'linear-gradient(135deg, rgba(212, 168, 75, 0.08) 0%, rgba(196, 30, 58, 0.04) 100%)' }}
            >
              <div className="text-2xl mb-1">🌟</div>
              <div className="text-sm font-medium" style={{ color: '#c41e3a' }}>吉星高照</div>
              <div className="text-xs mt-1 leading-relaxed" style={{ color: '#8b8578' }}>
                宜：求财、订盟、嫁娶<br/>
                忌：动土、破土、安葬
              </div>
            </div>
          </div>

          {/* 主按钮区域 */}
          <div 
            className={`space-y-3 ${mounted ? 'animate-fade-in-up' : 'opacity-0'}`}
            style={{ animationDelay: '0.3s' }}
          >
            {/* 开始测算 */}
            <button
              onClick={handleStartCalculate}
              className="w-full cinnabar-glow text-white btn-primary"
            >
              <span className="text-lg">🌙</span>
              <span>开始测算八字</span>
            </button>

            {/* 已有命盘 */}
            {savedChart && (
              <button
                onClick={handleViewExisting}
                className="w-full glass-card btn-secondary"
                style={{ color: '#2d2a26' }}
              >
                <span className="text-lg">📜</span>
                <div className="text-left">
                  <span>查看已有命盘</span>
                  <div className="text-xs mt-0.5" style={{ color: '#8b8578' }}>
                    {savedChart.yearPillar} · {savedChart.monthPillar} · {savedChart.dayPillar} · {savedChart.hourPillar}
                  </div>
                </div>
              </button>
            )}

            {/* AI对话入口 */}
            <button
              onClick={handleAIChat}
              className="w-full gold-button btn-primary"
            >
              <span className="text-lg">💬</span>
              <span>与命理师聊聊</span>
            </button>
          </div>

          {/* 功能入口 - 响应式网格 */}
          <div 
            className={`mt-6 grid grid-cols-2 gap-3 ${mounted ? 'animate-fade-in-up' : 'opacity-0'}`}
            style={{ animationDelay: '0.45s' }}
          >
            <button
              onClick={() => router.push('/academy')}
              className="glass-card p-4 text-left card-hover"
            >
              <div className="text-2xl mb-2">📚</div>
              <div className="font-medium text-sm" style={{ color: '#2d2a26' }}>命理学院</div>
              <div className="text-xs mt-0.5" style={{ color: '#8b8578' }}>学习命理知识</div>
            </button>
            <button
              onClick={() => router.push('/profile')}
              className="glass-card p-4 text-left card-hover"
            >
              <div className="text-2xl mb-2">👤</div>
              <div className="font-medium text-sm" style={{ color: '#2d2a26' }}>我的</div>
              <div className="text-xs mt-0.5" style={{ color: '#8b8578' }}>个人中心</div>
            </button>
          </div>

          {/* 底部装饰 */}
          <div className="mt-10 pt-6 text-center">
            <div className="flex items-center justify-center gap-1.5 mb-3">
              {[...Array(5)].map((_, i) => (
                <div 
                  key={i}
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ 
                    background: '#d4a84b',
                    opacity: 0.25 + (i === 2 ? 0.3 : Math.abs(i - 2) * 0.1),
                    animation: `twinkle ${1.5 + i * 0.2}s ease-in-out infinite`,
                    animationDelay: `${i * 0.2}s`
                  }}
                />
              ))}
            </div>
            <p className="text-xs" style={{ color: '#8b8578' }}>
              让每一次相遇都有意义
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
