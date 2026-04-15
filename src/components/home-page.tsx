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
      {/* 背景渐变 */}
      <div className="absolute inset-0 bg-gradient-to-br from-rose-50 via-amber-50 to-orange-50" />
      
      {/* 装饰性云雾 */}
      <div className="absolute top-0 left-0 w-full h-1/2 overflow-hidden">
        <div className="cloud cloud-1" />
        <div className="cloud cloud-2" />
        <div className="cloud cloud-3" />
      </div>
      
      {/* 光晕装饰 */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full opacity-30"
        style={{ background: 'radial-gradient(circle, rgba(251, 191, 147, 0.6) 0%, transparent 70%)' }} />
      <div className="absolute bottom-40 right-0 w-64 h-64 rounded-full opacity-20"
        style={{ background: 'radial-gradient(circle, rgba(244, 114, 114, 0.4) 0%, transparent 70%)' }} />
      
      {/* 浮动的光点 */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full animate-float"
            style={{
              left: `${15 + i * 12}%`,
              top: `${20 + (i % 3) * 25}%`,
              background: i % 2 === 0 ? '#f59e0b' : '#fb7185',
              opacity: 0.4,
              animationDelay: `${i * 0.5}s`,
              animationDuration: `${4 + i * 0.5}s`
            }}
          />
        ))}
      </div>

      {/* 主内容 */}
      <main className="relative z-10 min-h-screen flex flex-col items-center justify-center px-5 py-16">
        {/* Logo区域 */}
        <div className={`text-center mb-12 ${mounted ? 'animate-fade-in' : 'opacity-0'}`}>
          {/* 仙气Logo */}
          <div className="relative inline-block mb-6">
            {/* 光环 */}
            <div className="absolute inset-0 -m-4 rounded-full animate-pulse-slow"
              style={{ background: 'radial-gradient(circle, rgba(251, 191, 147, 0.3) 0%, transparent 70%)' }} />
            <img 
              src="/logo-simple.jpeg" 
              alt="命遇" 
              className="w-28 h-28 rounded-full object-cover shadow-xl relative z-10"
              style={{ boxShadow: '0 0 40px rgba(251, 191, 147, 0.4)' }}
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="%23fef3c7" stroke="%23f59e0b" stroke-width="2"/><text x="50" y="58" text-anchor="middle" font-size="32" fill="%23c2413a">命</text></svg>';
              }}
            />
          </div>
          
          <h1 className="text-4xl font-light mb-3 tracking-widest" style={{ color: '#9f1239' }}>
            命遇
          </h1>
          <p className="text-sm tracking-wider" style={{ color: '#92400e' }}>
            遇见命中注定的自己
          </p>
          
          {/* 装饰线 */}
          <div className="flex items-center justify-center gap-3 mt-4">
            <div className="h-px w-12" style={{ background: 'linear-gradient(to right, transparent, #f59e0b, transparent)' }} />
            <span className="text-amber-400">✦</span>
            <div className="h-px w-12" style={{ background: 'linear-gradient(to right, transparent, #f59e0b, transparent)' }} />
          </div>
        </div>

        {/* 主按钮 */}
        <div className={`w-full max-w-xs space-y-4 ${mounted ? 'animate-fade-in-up' : 'opacity-0'}`} style={{ animationDelay: '0.2s' }}>
          
          {/* 核心按钮 - 开始测算 */}
          <button
            onClick={handleStartCalculate}
            className="group relative w-full overflow-hidden rounded-2xl py-4 px-6 text-left transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
            style={{ 
              background: 'linear-gradient(135deg, #be123c 0%, #e11d48 50%, #f43f5e 100%)',
              boxShadow: '0 10px 40px -10px rgba(190, 18, 60, 0.5), inset 0 1px 0 rgba(255,255,255,0.2)'
            }}
          >
            {/* 按钮高光 */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent" />
            
            <div className="relative flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-2xl backdrop-blur-sm">
                🌙
              </div>
              <div className="flex-1">
                <div className="text-white font-medium text-lg">开始测算八字</div>
                <div className="text-white/70 text-sm">探索你的命理密码</div>
              </div>
              <div className="text-white/50 text-xl group-hover:translate-x-1 transition-transform">
                →
              </div>
            </div>
          </button>

          {/* 已有命盘 */}
          {savedChart && (
            <button
              onClick={handleViewExisting}
              className="group w-full bg-white/70 backdrop-blur-md rounded-2xl py-4 px-6 text-left transition-all duration-300 hover:bg-white/90 hover:scale-[1.02] active:scale-[0.98]"
              style={{ boxShadow: '0 4px 20px -5px rgba(0,0,0,0.1)' }}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                  style={{ background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)' }}>
                  📜
                </div>
                <div className="flex-1">
                  <div className="font-medium" style={{ color: '#374151' }}>查看已有命盘</div>
                  <div className="text-sm mt-0.5" style={{ color: '#92400e' }}>
                    {savedChart.yearPillar} · {savedChart.monthPillar} · {savedChart.dayPillar} · {savedChart.hourPillar}
                  </div>
                </div>
                <div className="text-amber-600 text-xl group-hover:translate-x-1 transition-transform">
                  →
                </div>
              </div>
            </button>
          )}

          {/* AI命理师 */}
          <button
            onClick={handleAIChat}
            className="group w-full bg-gradient-to-r from-amber-100/80 to-orange-100/80 backdrop-blur-md rounded-2xl py-4 px-6 text-left transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
            style={{ boxShadow: '0 4px 20px -5px rgba(245, 158, 11, 0.3)' }}
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                style={{ background: 'linear-gradient(135deg, #fcd34d 0%, #f59e0b 100%)' }}>
                💬
              </div>
              <div className="flex-1">
                <div className="font-medium" style={{ color: '#78350f' }}>与命理师聊聊</div>
                <div className="text-sm mt-0.5" style={{ color: '#92400e' }}>六位名师为你解惑</div>
              </div>
              <div className="text-amber-600 text-xl group-hover:translate-x-1 transition-transform">
                →
              </div>
            </div>
          </button>
        </div>

        {/* 底部功能入口 */}
        <div className={`mt-10 flex gap-6 ${mounted ? 'animate-fade-in-up' : 'opacity-0'}`} style={{ animationDelay: '0.4s' }}>
          <button
            onClick={() => router.push('/academy')}
            className="flex flex-col items-center gap-2 transition-transform hover:scale-105"
          >
            <div className="w-14 h-14 rounded-2xl bg-white/60 backdrop-blur-md flex items-center justify-center text-2xl"
              style={{ boxShadow: '0 4px 15px -3px rgba(0,0,0,0.08)' }}>
              📚
            </div>
            <span className="text-xs font-medium" style={{ color: '#78350f' }}>命理学院</span>
          </button>
          
          <button
            onClick={() => router.push('/profile')}
            className="flex flex-col items-center gap-2 transition-transform hover:scale-105"
          >
            <div className="w-14 h-14 rounded-2xl bg-white/60 backdrop-blur-md flex items-center justify-center text-2xl"
              style={{ boxShadow: '0 4px 15px -3px rgba(0,0,0,0.08)' }}>
              👤
            </div>
            <span className="text-xs font-medium" style={{ color: '#78350f' }}>我的</span>
          </button>
        </div>

        {/* 底部文字 */}
        <div className={`mt-16 text-center ${mounted ? 'animate-fade-in' : 'opacity-0'}`} style={{ animationDelay: '0.6s' }}>
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="w-8 h-px" style={{ background: 'linear-gradient(to right, transparent, #f59e0b)' }} />
            <span className="text-amber-400/60 text-xs">✦</span>
            <div className="w-8 h-px" style={{ background: 'linear-gradient(to left, transparent, #f59e0b)' }} />
          </div>
          <p className="text-xs" style={{ color: '#92400e', opacity: 0.6 }}>
            让每一次相遇都有意义
          </p>
        </div>
      </main>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); opacity: 0.4; }
          50% { transform: translateY(-15px); opacity: 0.7; }
        }
        
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.1); }
        }
        
        .animate-float {
          animation: float 4s ease-in-out infinite;
        }
        
        .animate-fade-in {
          animation: fade-in 0.8s ease-out forwards;
        }
        
        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
        }
        
        .animate-pulse-slow {
          animation: pulse-slow 3s ease-in-out infinite;
        }
        
        .cloud {
          position: absolute;
          background: linear-gradient(to bottom, rgba(255,255,255,0.8), rgba(255,255,255,0));
          border-radius: 50%;
          filter: blur(20px);
        }
        
        .cloud-1 {
          width: 300px;
          height: 100px;
          top: 10%;
          left: -10%;
          animation: drift 20s ease-in-out infinite;
        }
        
        .cloud-2 {
          width: 200px;
          height: 80px;
          top: 25%;
          right: -5%;
          animation: drift 15s ease-in-out infinite reverse;
        }
        
        .cloud-3 {
          width: 250px;
          height: 90px;
          top: 5%;
          left: 30%;
          animation: drift 25s ease-in-out infinite;
        }
        
        @keyframes drift {
          0%, 100% { transform: translateX(0) translateY(0); }
          50% { transform: translateX(30px) translateY(-10px); }
        }
      `}</style>
    </div>
  );
}
