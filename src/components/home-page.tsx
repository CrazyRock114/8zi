'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface HomePageProps {
  onStartCalculate: () => void;
  onViewExisting: () => void;
  savedChart?: SavedChart | null;
}

interface SavedChart {
  id: string;
  name: string;
  yearPillar: string;
  monthPillar: string;
  dayPillar: string;
  hourPillar: string;
  birthDate: string;
}

export function HomePage({ onStartCalculate, onViewExisting, savedChart }: HomePageProps) {
  const [showIntro, setShowIntro] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div 
      className="min-h-screen relative overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #faf6f0 0%, #f5ede3 50%, #ebe3d7 100%)'
      }}
    >
      {/* 背景纹理 */}
      <div className="absolute inset-0 opacity-30">
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(184, 134, 11, 0.08) 1px, transparent 0)`,
            backgroundSize: '40px 40px'
          }}
        />
      </div>

      {/* 装饰性光晕 */}
      <div className="absolute top-0 left-1/4 w-[400px] h-[400px] rounded-full opacity-20"
        style={{ background: 'radial-gradient(circle, rgba(184, 134, 11, 0.15) 0%, transparent 70%)' }}
      />
      <div className="absolute bottom-0 right-1/4 w-[300px] h-[300px] rounded-full opacity-15"
        style={{ background: 'radial-gradient(circle, rgba(155, 35, 53, 0.1) 0%, transparent 70%)' }}
      />

      {/* 主内容 */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* 顶部导航 */}
        <header className="flex justify-between items-center p-6">
          <div className="flex items-center gap-3">
            <img 
              src="/logo1.png" 
              alt="命遇" 
              className="w-10 h-10 object-contain"
            />
            <span 
              className="text-xl font-medium tracking-wider"
              style={{ color: '#9b2335' }}
            >
              命遇
            </span>
          </div>
          
          <button 
            onClick={() => setShowIntro(true)}
            className="text-sm px-4 py-2 rounded-full transition-all hover:scale-105"
            style={{ 
              color: '#7a6f5d',
              background: 'rgba(184, 134, 11, 0.08)'
            }}
          >
            了解命遇
          </button>
        </header>

        {/* 核心区域 */}
        <main className="flex-1 flex flex-col items-center justify-center px-6 -mt-12">
          {/* 主标题区 */}
          <div className="text-center mb-10 animate-fade-in-up">
            {/* Logo大图 */}
            <div className="mb-6">
              <img 
                src="/logo2.png" 
                alt="命遇"
                className="w-28 h-28 mx-auto object-contain animate-float"
                style={{ filter: 'drop-shadow(0 4px 15px rgba(184, 134, 11, 0.25))' }}
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                  (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                }}
              />
              {/* SVG备用 */}
              <svg
                className="hidden w-28 h-28 mx-auto"
                viewBox="0 0 100 100"
                fill="none"
                style={{ filter: 'drop-shadow(0 4px 15px rgba(184, 134, 11, 0.25))' }}
              >
                <circle cx="50" cy="50" r="45" stroke="#b8860b" strokeWidth="1.5" fill="none"/>
                <circle cx="50" cy="50" r="38" stroke="#b8860b" strokeWidth="1" fill="none" opacity="0.5"/>
                <path d="M50 5 A45 45 0 0 1 95 50" stroke="#9b2335" strokeWidth="2" fill="none"/>
                <path d="M95 50 A45 45 0 0 1 50 95" stroke="#b8860b" strokeWidth="2" fill="none"/>
                <path d="M50 95 A45 45 0 0 1 5 50" stroke="#9b2335" strokeWidth="2" fill="none"/>
                <path d="M5 50 A45 45 0 0 1 50 5" stroke="#b8860b" strokeWidth="2" fill="none"/>
                <circle cx="50" cy="50" r="12" stroke="#b8860b" strokeWidth="1.5" fill="none"/>
                <circle cx="50" cy="42" r="4" fill="#b8860b"/>
                <circle cx="50" cy="58" r="4" stroke="#b8860b" strokeWidth="1.5" fill="none"/>
              </svg>
            </div>
            
            <h1 
              className="text-4xl font-bold mb-3 tracking-[0.35em]"
              style={{
                background: 'linear-gradient(135deg, #9b2335 0%, #c41e3a 50%, #9b2335 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              命 遇
            </h1>
            <p style={{ color: '#7a6f5d' }}>
              探索命运的智慧，照见人生的方向
            </p>
          </div>

          {/* 主要 CTA */}
          <div className="w-full max-w-sm space-y-4 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <button
              onClick={onStartCalculate}
              className="w-full cinnabar-glow text-white font-medium py-4 px-8 rounded-xl"
            >
              <span className="flex items-center justify-center gap-3">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                解开你的八字密码
              </span>
            </button>

            {/* 已有命盘入口 */}
            {savedChart && (
              <button
                onClick={onViewExisting}
                className="w-full rounded-xl font-medium py-4 px-8 transition-all hover:scale-[1.02]"
                style={{
                  background: 'rgba(255, 255, 255, 0.9)',
                  border: '2px solid rgba(184, 134, 11, 0.3)',
                  color: '#7a6f5d',
                  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.05)'
                }}
              >
                <span className="flex flex-col items-center gap-1">
                  <span className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ color: '#b8860b' }}>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    我已有命盘，直接查看
                  </span>
                  <span className="text-xs opacity-70">
                    {savedChart.yearPillar} · {savedChart.monthPillar} · {savedChart.dayPillar} · {savedChart.hourPillar}
                  </span>
                </span>
              </button>
            )}
          </div>
        </main>

        {/* 底部功能入口 */}
        <footer className="p-6">
          {/* 今日运势卡片 */}
          <div className="mb-6">
            <div 
              className="rounded-2xl p-5 animate-fade-in-up"
              style={{ 
                background: 'linear-gradient(135deg, rgba(155, 35, 53, 0.08) 0%, rgba(184, 134, 11, 0.08) 100%)',
                border: '1px solid rgba(184, 134, 11, 0.15)'
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg">🌅</span>
                  <span className="font-medium" style={{ color: '#5a4a3a' }}>今日运势</span>
                </div>
                <span 
                  className="text-xs px-3 py-1 rounded-full"
                  style={{ background: 'rgba(184, 134, 11, 0.15)', color: '#8a6508' }}
                >
                  甲木日
                </span>
              </div>
              <p className="text-sm" style={{ color: '#7a6f5d' }}>
                今日宜静心思考，忌冲动决策。财运平稳，感情需多沟通。
              </p>
            </div>
          </div>

          {/* 功能入口网格 */}
          <div className="grid grid-cols-3 gap-4">
            <Link 
              href="/ai" 
              className="chinese-card rounded-xl p-4 text-center transition-all hover:scale-105"
            >
              <div className="w-12 h-12 mx-auto mb-2 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #9b2335 0%, #c41e3a 100%)' }}>
                <span className="text-xl">🔮</span>
              </div>
              <div className="text-sm font-medium" style={{ color: '#5a4a3a' }}>AI命理师</div>
            </Link>
            <Link 
              href="/academy" 
              className="chinese-card rounded-xl p-4 text-center transition-all hover:scale-105"
            >
              <div className="w-12 h-12 mx-auto mb-2 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #b8860b 0%, #d4a84b 100%)' }}>
                <span className="text-xl">📜</span>
              </div>
              <div className="text-sm font-medium" style={{ color: '#5a4a3a' }}>命理学院</div>
            </Link>
            <Link 
              href="/profile" 
              className="chinese-card rounded-xl p-4 text-center transition-all hover:scale-105"
            >
              <div className="w-12 h-12 mx-auto mb-2 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #6b5b7a 0%, #8a7a9a 100%)' }}>
                <span className="text-xl">👤</span>
              </div>
              <div className="text-sm font-medium" style={{ color: '#5a4a3a' }}>我的</div>
            </Link>
          </div>
        </footer>
      </div>

      {/* 介绍弹窗 */}
      {showIntro && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-6"
          style={{ background: 'rgba(0, 0, 0, 0.5)' }}
          onClick={() => setShowIntro(false)}
        >
          <div 
            className="rounded-2xl p-8 max-w-md w-full animate-fade-in-up"
            style={{ 
              background: 'linear-gradient(135deg, #faf6f0 0%, #f5ede3 100%)',
              border: '1px solid rgba(184, 134, 11, 0.3)',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.2)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center mb-6">
              <img 
                src="/logo1.png" 
                alt="命遇"
                className="w-20 h-20 mx-auto mb-4 object-contain"
              />
              <h2 className="text-2xl font-bold mb-2" style={{ color: '#9b2335' }}>关于命遇</h2>
            </div>
            
            <div className="space-y-4 text-sm" style={{ color: '#5a4a3a' }}>
              <p>
                <strong style={{ color: '#9b2335' }}>命遇</strong>，源自宋代子平术法，融合现代AI技术，为您提供专业的八字命理解读。
              </p>
              <p>
                我们相信：<strong>命由天定，运由己造</strong>。了解命运，不是为了宿命，而是为了更好地把握人生方向。
              </p>
              <div 
                className="rounded-xl p-4 mt-4"
                style={{ background: 'rgba(155, 35, 53, 0.08)' }}
              >
                <p style={{ color: '#9b2335' }}>
                  <strong>免责声明</strong>
                </p>
                <p className="mt-1 opacity-80">
                  本服务仅供娱乐参考，不构成人生决策依据。
                </p>
              </div>
            </div>
            
            <button
              onClick={() => setShowIntro(false)}
              className="w-full mt-6 py-3 rounded-xl gold-button text-white font-medium"
            >
              我已知晓
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
