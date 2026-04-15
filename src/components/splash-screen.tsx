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
        background: 'linear-gradient(180deg, #faf8f5 0%, #f5f0eb 50%, #efe8e0 100%)'
      }}
    >
      {/* 装饰光晕 */}
      <div className="absolute inset-0 overflow-hidden">
        <div 
          className="absolute top-1/3 left-1/4 w-72 h-72 rounded-full"
          style={{ 
            background: 'radial-gradient(circle, rgba(212, 168, 75, 0.12) 0%, transparent 70%)',
            animation: 'pulse-glow 3.5s ease-in-out infinite'
          }} 
        />
        <div 
          className="absolute bottom-1/3 right-1/4 w-56 h-56 rounded-full"
          style={{ 
            background: 'radial-gradient(circle, rgba(196, 30, 58, 0.08) 0%, transparent 70%)',
            animation: 'pulse-glow 3.5s ease-in-out infinite',
            animationDelay: '1.5s'
          }} 
        />
        {/* 浮动粒子 */}
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${18 + i * 12}%`,
              top: `${22 + (i % 3) * 22}%`,
              width: `${2 + (i % 2) * 2}px`,
              height: `${2 + (i % 2) * 2}px`,
              background: i % 2 === 0 ? '#d4a84b' : '#c41e3a',
              opacity: 0.2,
              animation: `float-particle ${12 + i * 2}s linear infinite`,
              animationDelay: `${i * 0.6}s`
            }}
          />
        ))}
      </div>

      {/* Logo区域 - 简洁设计 */}
      <div className="relative z-10 text-center">
        {/* 简洁Logo图片 */}
        <div className="mb-6">
          <img 
            src="/logo-simple.jpeg" 
            alt="命遇" 
            className="w-28 h-28 mx-auto logo-glow"
            style={{ animation: 'float 3s ease-in-out infinite' }}
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="none" stroke="%23d4a84b" stroke-width="2"/><path d="M30 50 Q50 20 70 50 Q50 80 30 50" fill="none" stroke="%23c41e3a" stroke-width="1.5"/></svg>';
            }}
          />
        </div>

        {/* 标题 - 只有文字 */}
        <h1 
          className="text-4xl font-semibold mb-3 tracking-wider"
          style={{ 
            background: 'linear-gradient(135deg, #c41e3a 0%, #d4a84b 50%, #c41e3a 100%)',
            backgroundSize: '200% 200%',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            animation: 'shimmer 3s ease infinite'
          }}
        >
          命遇
        </h1>
        
        <p className="text-sm mb-8" style={{ color: '#8b8578' }}>
          遇见命中注定的自己
        </p>

        {/* 进度条 */}
        <div className="w-44 mx-auto">
          <div 
            className="h-1 rounded-full overflow-hidden"
            style={{ background: 'rgba(212, 168, 75, 0.12)' }}
          >
            <div 
              className="h-full rounded-full transition-all duration-200 ease-out"
              style={{ 
                width: `${Math.min(progress, 100)}%`,
                background: 'linear-gradient(90deg, #c41e3a 0%, #d4a84b 100%)',
                boxShadow: '0 0 10px rgba(212, 168, 75, 0.4)'
              }}
            />
          </div>
          <p className="text-xs mt-3" style={{ color: '#8b8578' }}>
            {progress < 30 ? '命盘解析中...' : 
             progress < 60 ? '五行推演中...' : 
             progress < 85 ? '神煞判定中...' : '命理启示中...'}
          </p>
        </div>
      </div>

      {/* 底部装饰 */}
      <div className="absolute bottom-10 flex items-center gap-1.5">
        {[...Array(5)].map((_, i) => (
          <div 
            key={i}
            className="w-1.5 h-1.5 rounded-full"
            style={{ 
              background: '#d4a84b',
              opacity: 0.2 + (i === 2 ? 0.3 : Math.abs(i - 2) * 0.1),
              animation: `twinkle ${1.5 + i * 0.2}s ease-in-out infinite`,
              animationDelay: `${i * 0.2}s`
            }}
          />
        ))}
      </div>
    </div>
  );
}
