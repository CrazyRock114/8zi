'use client';

import { useState, useEffect } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // 进度条动画
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        // 随机增加进度，模拟加载
        return prev + Math.random() * 8 + 2;
      });
    }, 100);

    // 渐隐并完成
    const completeTimer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onComplete, 500);
    }, 2500);

    return () => {
      clearInterval(progressInterval);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div 
      className={`fixed inset-0 flex flex-col items-center justify-center transition-opacity duration-500 ${
        isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
      style={{ 
        background: 'linear-gradient(180deg, #faf8f5 0%, #f5f0eb 50%, #efe8e0 100%)'
      }}
    >
      {/* 装饰光晕 */}
      <div className="absolute inset-0 overflow-hidden">
        <div 
          className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full"
          style={{ 
            background: 'radial-gradient(circle, rgba(212, 168, 75, 0.15) 0%, transparent 70%)',
            animation: 'pulse-glow 4s ease-in-out infinite'
          }} 
        />
        <div 
          className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full"
          style={{ 
            background: 'radial-gradient(circle, rgba(196, 30, 58, 0.1) 0%, transparent 70%)',
            animation: 'pulse-glow 4s ease-in-out infinite',
            animationDelay: '2s'
          }} 
        />
        {/* 浮动粒子 */}
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 rounded-full"
            style={{
              left: `${15 + i * 10}%`,
              top: `${20 + (i % 3) * 25}%`,
              background: i % 2 === 0 ? '#d4a84b' : '#c41e3a',
              opacity: 0.3,
              animation: `float-particle ${10 + i * 2}s linear infinite`,
              animationDelay: `${i * 0.5}s`
            }}
          />
        ))}
      </div>

      {/* Logo区域 */}
      <div className="relative z-10 text-center">
        {/* 光环 */}
        <div className="relative inline-block mb-8">
          <div 
            className="absolute inset-0 -m-12 rounded-full"
            style={{ 
              background: 'radial-gradient(circle, rgba(212, 168, 75, 0.25) 0%, transparent 60%)',
              animation: 'pulse-glow 3s ease-in-out infinite'
            }} 
          />
          <img 
            src="/logo1.png" 
            alt="命遇" 
            className="relative w-32 h-32 mx-auto logo-glow"
            style={{ animation: 'float 3s ease-in-out infinite' }}
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="none" stroke="%23d4a84b" stroke-width="2"/><path d="M50 5 L50 95 M5 50 L95 50" stroke="%23c41e3a" stroke-width="1" opacity="0.5"/></svg>';
            }}
          />
        </div>

        {/* 标题 */}
        <h1 
          className="text-5xl font-semibold mb-3 tracking-wider"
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
        
        <p className="text-base mb-10" style={{ color: '#8b8578' }}>
          遇见命中注定的自己
        </p>

        {/* 进度条 */}
        <div className="w-48 mx-auto">
          <div 
            className="h-1 rounded-full overflow-hidden"
            style={{ background: 'rgba(212, 168, 75, 0.15)' }}
          >
            <div 
              className="h-full rounded-full transition-all duration-200 ease-out"
              style={{ 
                width: `${Math.min(progress, 100)}%`,
                background: 'linear-gradient(90deg, #c41e3a 0%, #d4a84b 100%)',
                boxShadow: '0 0 10px rgba(212, 168, 75, 0.5)'
              }}
            />
          </div>
          <p className="text-xs mt-3" style={{ color: '#8b8578' }}>
            {progress < 30 ? '命盘解析中...' : 
             progress < 60 ? '五行推演中...' : 
             progress < 90 ? '神煞判定中...' : '命理启示中...'}
          </p>
        </div>
      </div>

      {/* 底部装饰 */}
      <div className="absolute bottom-12 flex items-center gap-1">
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

      {/* 角落装饰 */}
      <div 
        className="absolute top-8 left-8 text-4xl opacity-20"
        style={{ animation: 'float 4s ease-in-out infinite' }}
      >
        ✧
      </div>
      <div 
        className="absolute bottom-12 right-8 text-4xl opacity-20"
        style={{ animation: 'float 4s ease-in-out infinite', animationDelay: '1s' }}
      >
        ☽
      </div>
    </div>
  );
}
