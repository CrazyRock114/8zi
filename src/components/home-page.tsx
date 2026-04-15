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

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div 
      className="min-h-screen"
      style={{ 
        background: 'linear-gradient(180deg, #faf6f0 0%, #f5ede3 50%, #ebe3d8 100%)'
      }}
    >
      {/* 主内容区域 - 居中布局 */}
      <main className="max-w-lg mx-auto px-6 py-8 md:py-12">
        {/* Logo区域 */}
        <div className={`text-center mb-10 ${mounted ? 'animate-fade-in-up' : 'opacity-0'}`}>
          <div className="relative inline-block mb-6">
            <img 
              src="/logo-app.jpeg" 
              alt="命遇" 
              className="w-24 h-24 mx-auto md:w-28 md:h-28 rounded-full shadow-lg"
              style={{ objectFit: 'cover' }}
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#faf6f0" stroke="#9b2335" stroke-width="3"/><text x="50" y="62" text-anchor="middle" font-size="40">☯</text></svg>');
              }}
            />
          </div>
          
          <h1 className="text-3xl md:text-4xl font-semibold mb-3" style={{ color: '#9b2335' }}>
            命遇
          </h1>
          <p className="text-base md:text-lg" style={{ color: '#7a6f5d' }}>
            遇见命中注定的自己
          </p>
        </div>

        {/* 今日运势卡片 */}
        <div 
          className={`glass-card p-5 mb-6 ${mounted ? 'animate-fade-in-up' : 'opacity-0'}`}
          style={{ animationDelay: '0.1s' }}
        >
          <div className="flex items-center gap-3 mb-3">
            <div 
              className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
              style={{ background: 'linear-gradient(135deg, #9b2335 0%, #c41e3a 100%)' }}
            >
              ✨
            </div>
            <div>
              <div className="text-sm font-medium" style={{ color: '#3d3429' }}>今日运势</div>
              <div className="text-xs" style={{ color: '#7a6f5d' }}>癸卯年 · 甲寅月 · 壬戌日</div>
            </div>
          </div>
          <div 
            className="rounded-xl p-4 text-center"
            style={{ background: 'rgba(184, 134, 11, 0.08)' }}
          >
            <div className="text-2xl mb-1">🌟</div>
            <div className="text-sm font-medium" style={{ color: '#9b2335' }}>吉星高照</div>
            <div className="text-xs mt-1" style={{ color: '#7a6f5d' }}>
              宜：求财、订盟、嫁娶<br/>
              忌：动土、破土、安葬
            </div>
          </div>
        </div>

        {/* 主按钮区域 */}
        <div 
          className={`space-y-4 ${mounted ? 'animate-fade-in-up' : 'opacity-0'}`}
          style={{ animationDelay: '0.2s' }}
        >
          {/* 开始测算 */}
          <button
            onClick={onStartCalculate}
            className="w-full cinnabar-glow text-white py-4 rounded-2xl font-medium text-lg"
          >
            <span className="flex items-center justify-center gap-2">
              <span className="text-xl">🌙</span>
              <span>开始测算八字</span>
            </span>
          </button>

          {/* 已有命盘 */}
          {savedChart && (
            <button
              onClick={onViewExisting}
              className="w-full glass-card py-4 rounded-2xl font-medium text-base card-hover"
              style={{ color: '#3d3429' }}
            >
              <span className="flex items-center justify-center gap-2">
                <span className="text-lg">📜</span>
                <span>查看已有命盘</span>
              </span>
              <div className="text-xs mt-1" style={{ color: '#7a6f5d' }}>
                {savedChart.yearPillar} · {savedChart.monthPillar} · {savedChart.dayPillar} · {savedChart.hourPillar}
              </div>
            </button>
          )}

          {/* AI对话入口 */}
          <button
            onClick={() => router.push('/ai')}
            className="w-full gold-button py-4 rounded-2xl font-medium text-base"
          >
            <span className="flex items-center justify-center gap-2">
              <span className="text-lg">💬</span>
              <span>与命理师聊聊</span>
            </span>
          </button>
        </div>

        {/* 功能入口 - PC端网格布局 */}
        <div 
          className={`mt-8 grid grid-cols-2 gap-4 md:grid-cols-2 ${mounted ? 'animate-fade-in-up' : 'opacity-0'}`}
          style={{ animationDelay: '0.3s' }}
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
              <div className="font-medium text-sm" style={{ color: '#3d3429' }}>{item.label}</div>
              <div className="text-xs" style={{ color: '#7a6f5d' }}>{item.desc}</div>
            </button>
          ))}
        </div>

        {/* 底部 */}
        <div className="mt-12 text-center">
          <p className="text-xs" style={{ color: '#a89f8a' }}>
            命遇 · 让每一次相遇都有意义
          </p>
        </div>
      </main>
    </div>
  );
}
