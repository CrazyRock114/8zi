'use client';

import { useState, useEffect } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + Math.random() * 10 + 3;
      });
    }, 120);

    const completeTimer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onComplete, 400);
    }, 2200);

    return () => {
      clearInterval(progressInterval);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div 
      className={`fixed inset-0 flex flex-col items-center justify-center transition-opacity duration-400 ${
        isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
      style={{ 
        background: 'linear-gradient(180deg, #fdf8f6 0%, #faf5f0 50%, #f5efe8 100%)'
      }}
    >
      {/* 装饰光晕 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full"
          style={{ 
            background: 'radial-gradient(circle, rgba(251, 191, 147, 0.25) 0%, transparent 70%)',
            animation: 'pulse-glow 4s ease-in-out infinite'
          }} 
        />
      </div>

      {/* Logo区域 - 居中设计 */}
      <div className="relative z-10 text-center px-8">
        {/* Logo图片 - 带渐变背景圆形 */}
        <div 
          className="relative inline-flex items-center justify-center mb-8"
          style={{ animation: 'float 3s ease-in-out infinite' }}
        >
          {/* 外发光 */}
          <div 
            className="absolute inset-0 rounded-full"
            style={{ 
              background: 'radial-gradient(circle, rgba(251, 191, 147, 0.5) 0%, transparent 70%)',
              transform: 'scale(1.3)',
              filter: 'blur(10px)'
            }}
          />
          {/* Logo本体 */}
          <img 
            src="/logo-main.jpeg" 
            alt="命遇" 
            className="w-32 h-32 rounded-full object-cover relative z-10"
            style={{ boxShadow: '0 8px 40px rgba(196, 30, 58, 0.15)' }}
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color:%23fef3c7"/><stop offset="100%" style="stop-color:%23fde68a"/></linearGradient></defs><circle cx="100" cy="100" r="95" fill="url(#bg)" stroke="%23f59e0b" stroke-width="2"/><circle cx="100" cy="100" r="60" fill="none" stroke="%23c41e3a" stroke-width="1.5"/><text x="100" y="90" text-anchor="middle" font-size="28" font-family="serif" fill="%23c2413a">命</text><text x="100" y="125" text-anchor="middle" font-size="20" font-family="serif" fill="%23b45309">遇</text></svg>';
            }}
          />
        </div>

        {/* 标题 */}
        <h1 
          className="text-3xl font-light mb-3 tracking-[0.3em]"
          style={{ 
            color: '#9f1239',
            fontFamily: '"Noto Serif SC", "STSong", "SimSun", serif',
            letterSpacing: '0.3em',
            textIndent: '0.3em'
          }}
        >
          命遇
        </h1>
        
        <p 
          className="text-sm mb-10 tracking-[0.2em]"
          style={{ 
            color: '#b45309',
            fontFamily: '"Noto Serif SC", serif',
            opacity: 0.7,
            textIndent: '0.2em'
          }}
        >
          遇见命中注定的自己
        </p>

        {/* 进度条 */}
        <div className="w-36 mx-auto">
          <div 
            className="h-0.5 rounded-full overflow-hidden"
            style={{ background: 'rgba(196, 30, 58, 0.1)' }}
          >
            <div 
              className="h-full rounded-full transition-all duration-200 ease-out"
              style={{ 
                width: `${Math.min(progress, 100)}%`,
                background: 'linear-gradient(90deg, #c41e3a 0%, #f59e0b 100%)',
              }}
            />
          </div>
          <p 
            className="text-xs mt-4 tracking-wider"
            style={{ 
              color: '#92400e',
              opacity: 0.6,
              fontFamily: '"Noto Serif SC", serif'
            }}
          >
            {progress < 30 ? '命盘解析中' : 
             progress < 60 ? '五行推演中' : 
             progress < 85 ? '神煞判定中' : '命理启示中'}
          </p>
        </div>
      </div>

      <style jsx>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@300;400;500&display=swap');
        
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        
        @keyframes pulse-glow {
          0%, 100% { opacity: 0.6; transform: translate(-50%, -50%) scale(1); }
          50% { opacity: 0.9; transform: translate(-50%, -50%) scale(1.1); }
        }
        
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
