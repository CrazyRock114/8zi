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
        background: 'linear-gradient(180deg, #faf6f0 0%, #f5ede3 50%, #ebe3d8 100%)'
      }}
    >
      {/* 装饰光晕 */}
      <div className="absolute inset-0 overflow-hidden">
        <div 
          className="absolute top-1/3 left-1/4 w-80 h-80 rounded-full"
          style={{ 
            background: 'radial-gradient(circle, rgba(184, 134, 11, 0.12) 0%, transparent 70%)'
          }} 
        />
        <div 
          className="absolute bottom-1/3 right-1/4 w-64 h-64 rounded-full"
          style={{ 
            background: 'radial-gradient(circle, rgba(155, 35, 53, 0.08) 0%, transparent 70%)'
          }} 
        />
      </div>

      {/* Logo区域 */}
      <div className="relative z-10 text-center px-6">
        <div className="relative inline-block mb-8">
          <img 
            src="/logo-app.jpeg" 
            alt="命遇" 
            className="w-28 h-28 mx-auto md:w-32 md:h-32 rounded-full shadow-lg"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#faf6f0" stroke="#9b2335" stroke-width="3"/><text x="50" y="62" text-anchor="middle" font-size="40">☯</text></svg>');
            }}
          />
        </div>

        <h1 
          className="text-4xl md:text-5xl font-semibold mb-3"
          style={{ color: '#9b2335' }}
        >
          命遇
        </h1>
        
        <p className="text-base md:text-lg mb-10" style={{ color: '#7a6f5d' }}>
          遇见命中注定的自己
        </p>

        {/* 进度条 */}
        <div className="w-48 md:w-56 mx-auto">
          <div 
            className="h-1 rounded-full overflow-hidden"
            style={{ background: 'rgba(184, 134, 11, 0.12)' }}
          >
            <div 
              className="h-full rounded-full transition-all duration-200 ease-out"
              style={{ 
                width: `${Math.min(progress, 100)}%`,
                background: 'linear-gradient(90deg, #9b2335 0%, #b8860b 100%)'
              }}
            />
          </div>
          <p className="text-xs mt-3" style={{ color: '#7a6f5d' }}>
            {progress < 30 ? '命盘解析中...' : 
             progress < 60 ? '五行推演中...' : 
             progress < 90 ? '神煞判定中...' : '命理启示中...'}
          </p>
        </div>
      </div>
    </div>
  );
}
