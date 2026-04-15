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
    <div className="min-h-screen relative overflow-hidden">
      {/* 背景 */}
      <div className="absolute inset-0 bg-gradient-to-b from-rose-50 via-amber-50/50 to-white" />
      
      {/* 朦胧光晕 */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full opacity-40"
        style={{ background: 'radial-gradient(circle, rgba(253, 186, 116, 0.5) 0%, rgba(253, 186, 116, 0) 70%)' }} />
      
      {/* 装饰线条 */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="lines" patternUnits="userSpaceOnUse" width="60" height="60">
            <path d="M0 30 Q30 0 60 30 Q30 60 0 30" fill="none" stroke="#c2413a" strokeWidth="0.5"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#lines)" />
      </svg>

      {/* 飘落的花瓣 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="petal absolute text-lg"
            style={{
              left: `${10 + i * 15}%`,
              animation: `fall ${8 + i * 2}s ease-in-out infinite`,
              animationDelay: `${i * 1.5}s`,
              opacity: 0.15 + (i % 3) * 0.1
            }}
          >
            🌸
          </div>
        ))}
      </div>

      {/* 主内容 */}
      <main className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 py-16">
        
        {/* Logo区域 */}
        <div className={`text-center mb-14 ${mounted ? 'animate-rise' : 'opacity-0'}`}>
          {/* 仙气Logo */}
          <div className="relative inline-block mb-8">
            <div className="absolute inset-0 -m-6 rounded-full animate-glow"
              style={{ background: 'radial-gradient(circle, rgba(251, 191, 147, 0.4) 0%, transparent 60%)' }} />
            <img 
              src="/logo-simple.jpeg" 
              alt="命遇" 
              className="w-24 h-24 rounded-full object-cover relative z-10"
              style={{ boxShadow: '0 0 50px rgba(251, 191, 147, 0.5), 0 8px 32px rgba(0,0,0,0.1)' }}
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="%23fef3c7" stroke="%23f59e0b" stroke-width="1.5"/><text x="50" y="58" text-anchor="middle" font-size="28" font-family="serif" fill="%23c2413a">命</text></svg>';
              }}
            />
          </div>
          
          <h1 className="text-5xl font-light mb-3 tracking-widest" 
            style={{ 
              color: '#991b1b',
              fontFamily: '"Noto Serif SC", "STSong", "SimSun", serif',
              textShadow: '0 2px 20px rgba(194, 65, 12, 0.15)'
            }}>
            命遇
          </h1>
          
          <p className="text-base tracking-[0.3em] mt-2" style={{ color: '#b45309', fontFamily: '"Noto Serif SC", serif' }}>
            遇见命中注定的自己
          </p>
          
          {/* 装饰 */}
          <div className="flex items-center justify-center gap-4 mt-6">
            <div className="h-px w-16" style={{ background: 'linear-gradient(to right, transparent, #f59e0b, transparent)' }} />
            <span className="text-amber-400/70 text-lg">◈</span>
            <div className="h-px w-16" style={{ background: 'linear-gradient(to right, transparent, #f59e0b, transparent)' }} />
          </div>
        </div>

        {/* 主按钮组 */}
        <div className={`w-full max-w-[280px] space-y-3 ${mounted ? 'animate-rise' : 'opacity-0'}`} style={{ animationDelay: '0.2s' }}>
          
          {/* 开始测算 */}
          <button
            onClick={handleStartCalculate}
            className="group relative w-full py-3.5 px-5 rounded-xl text-left transition-all duration-300 hover:translate-y-[-2px]"
            style={{ 
              background: 'linear-gradient(135deg, rgba(190, 18, 60, 0.08) 0%, rgba(244, 63, 94, 0.05) 100%)',
              border: '1px solid rgba(190, 18, 60, 0.15)',
              boxShadow: '0 4px 20px -8px rgba(190, 18, 60, 0.2)'
            }}
          >
            <div className="flex items-center gap-4">
              <span className="text-2xl">🌙</span>
              <div>
                <div className="text-sm font-normal" style={{ color: '#9f1239', fontFamily: '"Noto Serif SC", serif' }}>
                  开始测算八字
                </div>
                <div className="text-xs mt-0.5" style={{ color: '#be123c', opacity: 0.6 }}>
                  探索你的命理密码
                </div>
              </div>
            </div>
          </button>

          {/* 已有命盘 */}
          {savedChart && (
            <button
              onClick={handleViewExisting}
              className="group relative w-full py-3.5 px-5 rounded-xl text-left transition-all duration-300 hover:translate-y-[-2px]"
              style={{ 
                background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.08) 0%, rgba(253, 224, 71, 0.05) 100%)',
                border: '1px solid rgba(251, 191, 36, 0.2)',
                boxShadow: '0 4px 20px -8px rgba(251, 191, 36, 0.2)'
              }}
            >
              <div className="flex items-center gap-4">
                <span className="text-2xl">📜</span>
                <div>
                  <div className="text-sm font-normal" style={{ color: '#78350f', fontFamily: '"Noto Serif SC", serif' }}>
                    查看已有命盘
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: '#92400e', opacity: 0.6 }}>
                    {savedChart.yearPillar} · {savedChart.monthPillar} · {savedChart.dayPillar} · {savedChart.hourPillar}
                  </div>
                </div>
              </div>
            </button>
          )}

          {/* AI命理师 */}
          <button
            onClick={handleAIChat}
            className="group relative w-full py-3.5 px-5 rounded-xl text-left transition-all duration-300 hover:translate-y-[-2px]"
            style={{ 
              background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.08) 0%, rgba(251, 191, 36, 0.05) 100%)',
              border: '1px solid rgba(245, 158, 11, 0.2)',
              boxShadow: '0 4px 20px -8px rgba(245, 158, 11, 0.2)'
            }}
          >
            <div className="flex items-center gap-4">
              <span className="text-2xl">💬</span>
              <div>
                <div className="text-sm font-normal" style={{ color: '#78350f', fontFamily: '"Noto Serif SC", serif' }}>
                  与命理师聊聊
                </div>
                <div className="text-xs mt-0.5" style={{ color: '#b45309', opacity: 0.6 }}>
                  六位名师为你解惑
                </div>
              </div>
            </div>
          </button>
        </div>

        {/* 底部功能 */}
        <div className={`mt-12 flex gap-8 ${mounted ? 'animate-rise' : 'opacity-0'}`} style={{ animationDelay: '0.4s' }}>
          <button
            onClick={() => router.push('/academy')}
            className="flex flex-col items-center gap-1.5 transition-all hover:translate-y-[-2px]"
          >
            <span className="text-2xl">📚</span>
            <span className="text-xs" style={{ color: '#78350f', fontFamily: '"Noto Serif SC", serif' }}>
              命理学院
            </span>
          </button>
          
          <button
            onClick={() => router.push('/profile')}
            className="flex flex-col items-center gap-1.5 transition-all hover:translate-y-[-2px]"
          >
            <span className="text-2xl">👤</span>
            <span className="text-xs" style={{ color: '#78350f', fontFamily: '"Noto Serif SC", serif' }}>
              我的
            </span>
          </button>
        </div>

        {/* 底部文字 */}
        <div className={`absolute bottom-10 ${mounted ? 'animate-rise' : 'opacity-0'}`} style={{ animationDelay: '0.6s' }}>
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="w-10 h-px" style={{ background: 'linear-gradient(to right, transparent, #f59e0b)' }} />
            <span className="text-amber-400/50 text-xs">◈</span>
            <div className="w-10 h-px" style={{ background: 'linear-gradient(to left, transparent, #f59e0b)' }} />
          </div>
          <p className="text-xs tracking-wider" style={{ color: '#b45309', opacity: 0.5, fontFamily: '"Noto Serif SC", serif' }}>
            让每一次相遇都有意义
          </p>
        </div>
      </main>

      <style jsx>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@300;400;500&display=swap');
        
        @keyframes rise {
          from { 
            opacity: 0; 
            transform: translateY(30px); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0); 
          }
        }
        
        @keyframes glow {
          0%, 100% { 
            opacity: 0.4; 
            transform: scale(1) translate(-50%, -50%); 
          }
          50% { 
            opacity: 0.6; 
            transform: scale(1.15) translate(-50%, -50%); 
          }
        }
        
        @keyframes fall {
          0% { 
            transform: translateY(-20px) rotate(0deg); 
            opacity: 0;
          }
          10% {
            opacity: 0.4;
          }
          90% {
            opacity: 0.4;
          }
          100% { 
            transform: translateY(100vh) rotate(360deg); 
            opacity: 0;
          }
        }
        
        .animate-rise {
          animation: rise 1s ease-out forwards;
        }
        
        .animate-glow {
          animation: glow 4s ease-in-out infinite;
          transform-origin: center center;
        }
        
        .petal {
          animation: fall linear infinite;
        }
      `}</style>
    </div>
  );
}
