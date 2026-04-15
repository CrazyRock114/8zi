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
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="particle"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 15}s`,
              animationDuration: `${15 + Math.random() * 10}s`,
              width: `${2 + Math.random() * 4}px`,
              height: `${2 + Math.random() * 4}px`,
              background: i % 3 === 0 ? '#d4a84b' : i % 3 === 1 ? '#c41e3a' : '#e8c0d0'
            }}
          />
        ))}
      </div>

      {/* 装饰光晕 */}
      <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full opacity-20" 
        style={{ background: 'radial-gradient(circle, rgba(212, 168, 75, 0.4) 0%, transparent 70%)' }} />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full opacity-15" 
        style={{ background: 'radial-gradient(circle, rgba(196, 30, 58, 0.3) 0%, transparent 70%)' }} />

      {/* 主内容 */}
      <main className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 py-12">
        {/* Logo区域 */}
        <div className={`text-center mb-12 ${mounted ? 'animate-fade-in-up' : 'opacity-0'}`}>
          <div className="relative inline-block mb-6">
            {/* 光环 */}
            <div className="absolute inset-0 -m-8">
              <div className="w-full h-full rounded-full" 
                style={{ 
                  background: 'radial-gradient(circle, rgba(212, 168, 75, 0.2) 0%, transparent 60%)',
                  animation: 'pulse-glow 4s ease-in-out infinite'
                }} />
            </div>
            {/* Logo图片 */}
            <img 
              src="/logo1.png" 
              alt="命遇" 
              className="relative w-28 h-28 mx-auto logo-glow float"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">☯️</text></svg>';
              }}
            />
          </div>
          
          <h1 className="text-4xl font-semibold mb-3 gradient-text tracking-wider">命遇</h1>
          <p className="text-base" style={{ color: '#8b8578' }}>
            遇见命中注定的自己
          </p>
        </div>

        {/* 今日运势卡片 */}
        <div 
          className={`w-full max-w-sm glass-card p-5 mb-6 card-hover ${mounted ? 'animate-fade-in-up' : 'opacity-0'}`}
          style={{ animationDelay: '0.2s' }}
        >
          <div className="flex items-center gap-3 mb-3">
            <div 
              className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
              style={{ background: 'linear-gradient(135deg, #c41e3a 0%, #e85a6b 100%)' }}
            >
              ✨
            </div>
            <div>
              <div className="text-sm font-medium" style={{ color: '#2d2a26' }}>今日运势</div>
              <div className="text-xs" style={{ color: '#8b8578' }}>癸卯年 · 甲寅月 · 壬戌日</div>
            </div>
          </div>
          <div 
            className="rounded-xl p-4 text-center"
            style={{ background: 'linear-gradient(135deg, rgba(212, 168, 75, 0.1) 0%, rgba(196, 30, 58, 0.05) 100%)' }}
          >
            <div className="text-2xl mb-1">🌟</div>
            <div className="text-sm font-medium" style={{ color: '#c41e3a' }}>吉星高照</div>
            <div className="text-xs mt-1" style={{ color: '#8b8578' }}>
              宜：求财、订盟、嫁娶<br/>
              忌：动土、破土、安葬
            </div>
          </div>
        </div>

        {/* 主按钮区域 */}
        <div 
          className={`w-full max-w-sm space-y-4 ${mounted ? 'animate-fade-in-up' : 'opacity-0'}`}
          style={{ animationDelay: '0.4s' }}
        >
          {/* 开始测算 */}
          <button
            onClick={handleStartCalculate}
            className="w-full cinnabar-glow text-white py-4 rounded-2xl font-medium text-lg relative overflow-hidden group"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              <span className="text-xl">🌙</span>
              <span>开始测算八字</span>
            </span>
            {/* 按钮光效 */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ 
                background: 'linear-gradient(135deg, transparent 0%, rgba(255,255,255,0.2) 50%, transparent 100%)',
              }} 
            />
          </button>

          {/* 已有命盘 */}
          {savedChart && (
            <button
              onClick={handleViewExisting}
              className="w-full glass-card py-4 rounded-2xl font-medium text-base card-hover"
              style={{ color: '#2d2a26' }}
            >
              <span className="flex items-center justify-center gap-2">
                <span className="text-lg">📜</span>
                <span>查看已有命盘</span>
              </span>
              <div className="text-xs mt-1" style={{ color: '#8b8578' }}>
                {savedChart.yearPillar} · {savedChart.monthPillar} · {savedChart.dayPillar} · {savedChart.hourPillar}
              </div>
            </button>
          )}

          {/* AI对话入口 */}
          <button
            onClick={handleAIChat}
            className="w-full gold-button py-4 rounded-2xl font-medium text-base"
          >
            <span className="flex items-center justify-center gap-2">
              <span className="text-lg">💬</span>
              <span>与命理师聊聊</span>
            </span>
          </button>
        </div>

        {/* 功能入口 */}
        <div 
          className={`w-full max-w-sm mt-8 grid grid-cols-2 gap-3 ${mounted ? 'animate-fade-in-up' : 'opacity-0'}`}
          style={{ animationDelay: '0.6s' }}
        >
          {[
            { icon: '📚', label: '命理学院', href: '/academy', desc: '学习命理知识' },
            { icon: '👤', label: '我的', href: '/profile', desc: '个人中心' },
          ].map((item) => (
            <button
              key={item.href}
              onClick={() => router.push(item.href)}
              className="glass-card p-4 text-left card-hover"
            >
              <div className="text-2xl mb-2">{item.icon}</div>
              <div className="font-medium text-sm" style={{ color: '#2d2a26' }}>{item.label}</div>
              <div className="text-xs" style={{ color: '#8b8578' }}>{item.desc}</div>
            </button>
          ))}
        </div>

        {/* 底部装饰 */}
        <div className="mt-auto pt-12 text-center">
          <div className="flex items-center justify-center gap-1 mb-2">
            {[...Array(5)].map((_, i) => (
              <div 
                key={i}
                className="w-1.5 h-1.5 rounded-full"
                style={{ 
                  background: '#d4a84b',
                  opacity: 0.3 + (i === 2 ? 0.4 : Math.abs(i - 2) * 0.15),
                  animation: `twinkle ${1.5 + i * 0.2}s ease-in-out infinite`,
                  animationDelay: `${i * 0.2}s`
                }}
              />
            ))}
          </div>
          <p className="text-xs" style={{ color: '#8b8578' }}>
            命遇 · 让每一次相遇都有意义
          </p>
        </div>
      </main>
    </div>
  );
}
