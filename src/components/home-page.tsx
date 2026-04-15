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
      <div className="absolute inset-0 bg-gradient-to-b from-rose-50/80 via-amber-50/50 to-white" />
      
      {/* 朦胧光晕 */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[500px] rounded-full opacity-40 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(253, 186, 116, 0.5) 0%, rgba(253, 186, 116, 0) 70%)' }} />

      {/* 飘落的花瓣 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="petal absolute text-base"
            style={{
              left: `${8 + i * 18}%`,
              animation: `fall ${10 + i * 2}s ease-in-out infinite`,
              animationDelay: `${i * 2}s`,
              opacity: 0.12
            }}
          >
            🌸
          </div>
        ))}
      </div>

      {/* 主内容 - 两边留白 */}
      <main className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 py-16">
        
        {/* Logo区域 */}
        <div className={`text-center mb-12 ${mounted ? 'animate-rise' : 'opacity-0'}`}>
          {/* Logo */}
          <div className="relative inline-block mb-6">
            <div className="absolute inset-0 -m-4 rounded-full animate-glow"
              style={{ background: 'radial-gradient(circle, rgba(251, 191, 147, 0.4) 0%, transparent 60%)' }} />
            <img 
              src="/logo-main.jpeg" 
              alt="命遇" 
              className="w-24 h-24 rounded-full object-cover relative z-10"
              style={{ boxShadow: '0 0 40px rgba(251, 191, 147, 0.4), 0 8px 30px rgba(0,0,0,0.08)' }}
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color:%23fef3c7"/><stop offset="100%" style="stop-color:%23fde68a"/></linearGradient></defs><circle cx="100" cy="100" r="95" fill="url(#bg)" stroke="%23f59e0b" stroke-width="2"/><text x="100" y="90" text-anchor="middle" font-size="28" font-family="serif" fill="%23c2413a">命</text><text x="100" y="125" text-anchor="middle" font-size="20" font-family="serif" fill="%23b45309">遇</text></svg>';
              }}
            />
          </div>
          
          <h1 className="text-4xl font-light tracking-[0.25em]" 
            style={{ 
              color: '#991b1b',
              fontFamily: '"Noto Serif SC", "STSong", serif',
              letterSpacing: '0.25em',
              textIndent: '0.25em'
            }}>
            命遇
          </h1>
          
          <p className="text-sm tracking-[0.2em] mt-3" 
            style={{ 
              color: '#b45309', 
              fontFamily: '"Noto Serif SC", serif',
              opacity: 0.75,
              textIndent: '0.2em'
            }}>
            遇见命中注定的自己
          </p>
          
          {/* 装饰线 */}
          <div className="flex items-center justify-center gap-4 mt-5">
            <div className="h-px w-12" style={{ background: 'linear-gradient(to right, transparent, #f59e0b, transparent)' }} />
            <span className="text-amber-400/60">◈</span>
            <div className="h-px w-12" style={{ background: 'linear-gradient(to right, transparent, #f59e0b, transparent)' }} />
          </div>
        </div>

        {/* 主按钮组 - 左右留白 */}
        <div className={`w-full max-w-[260px] space-y-3 ${mounted ? 'animate-rise' : 'opacity-0'}`} style={{ animationDelay: '0.15s' }}>
          
          {/* 开始测算 */}
          <button
            onClick={handleStartCalculate}
            className="group w-full py-3.5 px-5 rounded-xl text-left transition-all duration-300 hover:-translate-y-0.5"
            style={{ 
              background: 'linear-gradient(135deg, rgba(190, 18, 60, 0.08) 0%, rgba(244, 63, 94, 0.04) 100%)',
              border: '1px solid rgba(190, 18, 60, 0.12)',
              boxShadow: '0 2px 16px -4px rgba(190, 18, 60, 0.15)'
            }}
          >
            <div className="flex items-center gap-4">
              <span className="text-2xl">🌙</span>
              <div>
                <div className="text-sm font-normal leading-relaxed" 
                  style={{ 
                    color: '#9f1239', 
                    fontFamily: '"Noto Serif SC", serif',
                    lineHeight: '1.5'
                  }}>
                  开始测算八字
                </div>
                <div className="text-xs mt-0.5" 
                  style={{ 
                    color: '#be123c', 
                    opacity: 0.6,
                    fontFamily: '"Noto Serif SC", serif'
                  }}>
                  探索你的命理密码
                </div>
              </div>
            </div>
          </button>

          {/* 已有命盘 */}
          {savedChart && (
            <button
              onClick={handleViewExisting}
              className="group w-full py-3.5 px-5 rounded-xl text-left transition-all duration-300 hover:-translate-y-0.5"
              style={{ 
                background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.06) 0%, rgba(253, 224, 71, 0.04) 100%)',
                border: '1px solid rgba(251, 191, 36, 0.15)',
                boxShadow: '0 2px 16px -4px rgba(251, 191, 36, 0.15)'
              }}
            >
              <div className="flex items-center gap-4">
                <span className="text-2xl">📜</span>
                <div>
                  <div className="text-sm font-normal leading-relaxed" 
                    style={{ 
                      color: '#78350f', 
                      fontFamily: '"Noto Serif SC", serif',
                      lineHeight: '1.5'
                    }}>
                    查看已有命盘
                  </div>
                  <div className="text-xs mt-0.5" 
                    style={{ 
                      color: '#92400e', 
                      opacity: 0.6,
                      fontFamily: '"Noto Serif SC", serif'
                    }}>
                    {savedChart.yearPillar} · {savedChart.monthPillar} · {savedChart.dayPillar} · {savedChart.hourPillar}
                  </div>
                </div>
              </div>
            </button>
          )}

          {/* AI命理师 */}
          <button
            onClick={handleAIChat}
            className="group w-full py-3.5 px-5 rounded-xl text-left transition-all duration-300 hover:-translate-y-0.5"
            style={{ 
              background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.06) 0%, rgba(251, 191, 36, 0.04) 100%)',
              border: '1px solid rgba(245, 158, 11, 0.15)',
              boxShadow: '0 2px 16px -4px rgba(245, 158, 11, 0.15)'
            }}
          >
            <div className="flex items-center gap-4">
              <span className="text-2xl">💬</span>
              <div>
                <div className="text-sm font-normal leading-relaxed" 
                  style={{ 
                    color: '#78350f', 
                    fontFamily: '"Noto Serif SC", serif',
                    lineHeight: '1.5'
                  }}>
                  与命理师聊聊
                </div>
                <div className="text-xs mt-0.5" 
                  style={{ 
                    color: '#b45309', 
                    opacity: 0.6,
                    fontFamily: '"Noto Serif SC", serif'
                  }}>
                  六位名师为你解惑
                </div>
              </div>
            </div>
          </button>
        </div>

        {/* 底部功能 - 左右留白 */}
        <div className={`mt-10 flex gap-10 ${mounted ? 'animate-rise' : 'opacity-0'}`} style={{ animationDelay: '0.3s' }}>
          <button
            onClick={() => router.push('/academy')}
            className="flex flex-col items-center gap-2 transition-all hover:-translate-y-0.5"
          >
            <span className="text-2xl">📚</span>
            <span className="text-xs" 
              style={{ 
                color: '#78350f', 
                fontFamily: '"Noto Serif SC", serif'
              }}>
              命理学院
            </span>
          </button>
          
          <button
            onClick={() => router.push('/profile')}
            className="flex flex-col items-center gap-2 transition-all hover:-translate-y-0.5"
          >
            <span className="text-2xl">👤</span>
            <span className="text-xs" 
              style={{ 
                color: '#78350f', 
                fontFamily: '"Noto Serif SC", serif'
              }}>
              我的
            </span>
          </button>
        </div>

        {/* 底部文字 */}
        <div className={`absolute bottom-10 ${mounted ? 'animate-rise' : 'opacity-0'}`} style={{ animationDelay: '0.45s' }}>
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="w-10 h-px" style={{ background: 'linear-gradient(to right, transparent, #f59e0b)' }} />
            <span className="text-amber-400/40 text-xs">◈</span>
            <div className="w-10 h-px" style={{ background: 'linear-gradient(to left, transparent, #f59e0b)' }} />
          </div>
          <p className="text-xs tracking-wider" 
            style={{ 
              color: '#b45309', 
              opacity: 0.45, 
              fontFamily: '"Noto Serif SC", serif'
            }}>
            让每一次相遇都有意义
          </p>
        </div>
      </main>

      <style jsx>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@300;400;500&display=swap');
        
        @keyframes rise {
          from { 
            opacity: 0; 
            transform: translateY(20px); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0); 
          }
        }
        
        @keyframes glow {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 0.6; }
        }
        
        @keyframes fall {
          0% { 
            transform: translateY(-30px) rotate(0deg); 
            opacity: 0;
          }
          10% { opacity: 0.12; }
          90% { opacity: 0.12; }
          100% { 
            transform: translateY(100vh) rotate(360deg); 
            opacity: 0;
          }
        }
        
        .animate-rise {
          animation: rise 0.8s ease-out forwards;
        }
        
        .animate-glow {
          animation: glow 4s ease-in-out infinite;
        }
        
        .petal {
          animation: fall linear infinite;
        }
      `}</style>
    </div>
  );
}
