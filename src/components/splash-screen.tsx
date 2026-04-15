'use client';

import { useState, useEffect } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [fadeOut, setFadeOut] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // 进度动画
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 2;
      });
    }, 40);

    const timer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(onComplete, 1000);
    }, 2800);
    
    return () => {
      clearTimeout(timer);
      clearInterval(progressInterval);
    };
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center transition-opacity duration-1000 ${
        fadeOut ? 'opacity-0' : 'opacity-100'
      }`}
      style={{
        background: 'linear-gradient(135deg, #1a1612 0%, #2a2320 50%, #1a1612 100%)'
      }}
    >
      {/* 装饰性光晕 */}
      <div className="absolute inset-0 overflow-hidden">
        <div 
          className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, rgba(184, 134, 11, 0.4) 0%, transparent 70%)'
          }}
        />
        <div 
          className="absolute bottom-1/4 left-1/4 w-[300px] h-[300px] rounded-full opacity-10"
          style={{
            background: 'radial-gradient(circle, rgba(155, 35, 53, 0.5) 0%, transparent 70%)'
          }}
        />
        <div 
          className="absolute top-1/4 right-1/4 w-[200px] h-[200px] rounded-full opacity-10"
          style={{
            background: 'radial-gradient(circle, rgba(184, 134, 11, 0.3) 0%, transparent 70%)'
          }}
        />
      </div>

      {/* 中央内容 */}
      <div className="relative z-10 text-center">
        {/* Logo */}
        <div className="mb-8 animate-float">
          <img 
            src="/logo1.png" 
            alt="命遇Logo"
            className="w-36 h-36 mx-auto object-contain"
            style={{
              filter: 'drop-shadow(0 4px 20px rgba(184, 134, 11, 0.4))'
            }}
            onError={(e) => {
              // 如果图片加载失败，显示SVG备用
              (e.target as HTMLImageElement).style.display = 'none';
              (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
            }}
          />
          {/* SVG备用Logo */}
          <svg
            className="hidden w-36 h-36 mx-auto"
            viewBox="0 0 100 100"
            fill="none"
            style={{ filter: 'drop-shadow(0 4px 20px rgba(184, 134, 11, 0.4))' }}
          >
            <circle cx="50" cy="50" r="48" stroke="#b8860b" strokeWidth="2" fill="none"/>
            <circle cx="50" cy="50" r="40" stroke="#b8860b" strokeWidth="1" fill="none" opacity="0.5"/>
            {/* 八卦符号简化版 */}
            <path d="M50 10 A40 40 0 0 1 90 50" stroke="#9b2335" strokeWidth="3" fill="none"/>
            <path d="M90 50 A40 40 0 0 1 50 90" stroke="#b8860b" strokeWidth="3" fill="none"/>
            <path d="M50 90 A40 40 0 0 1 10 50" stroke="#9b2335" strokeWidth="3" fill="none"/>
            <path d="M10 50 A40 40 0 0 1 50 10" stroke="#b8860b" strokeWidth="3" fill="none"/>
            {/* 中心 */}
            <circle cx="50" cy="50" r="15" stroke="#b8860b" strokeWidth="2" fill="none"/>
            <circle cx="50" cy="42" r="5" fill="#b8860b"/>
            <circle cx="50" cy="58" r="5" stroke="#b8860b" strokeWidth="2" fill="none"/>
          </svg>
        </div>

        {/* 品牌名称 */}
        <h1 
          className="text-5xl font-bold tracking-[0.3em] animate-fade-in-up mb-4"
          style={{
            background: 'linear-gradient(135deg, #d4a84b 0%, #f0d78c 50%, #b8860b 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: '0 2px 20px rgba(212, 168, 75, 0.3)'
          }}
        >
          命 遇
        </h1>
        
        {/* 副标题 */}
        <p className="text-lg mb-10 animate-fade-in-up" style={{ animationDelay: '0.5s', color: 'rgba(168, 159, 138, 0.9)' }}>
          探索命运的智慧，照见人生的方向
        </p>

        {/* 加载进度条 */}
        <div className="w-64 mx-auto animate-fade-in-up" style={{ animationDelay: '1s' }}>
          <div 
            className="h-1 rounded-full overflow-hidden"
            style={{ background: 'rgba(184, 134, 11, 0.2)' }}
          >
            <div 
              className="h-full rounded-full transition-all duration-100"
              style={{ 
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #b8860b, #d4a84b, #b8860b)'
              }}
            />
          </div>
          <p className="text-xs mt-3" style={{ color: 'rgba(168, 159, 138, 0.6)' }}>
            命盘推演中...
          </p>
        </div>
      </div>

      {/* 底部装饰文字 */}
      <div className="absolute bottom-10 left-0 right-0 flex justify-center gap-6 text-xs tracking-widest" style={{ color: 'rgba(184, 134, 11, 0.4)' }}>
        <span>天</span>
        <span style={{ color: 'rgba(155, 35, 53, 0.5)' }}>·</span>
        <span>地</span>
        <span style={{ color: 'rgba(155, 35, 53, 0.5)' }}>·</span>
        <span>人</span>
        <span style={{ color: 'rgba(155, 35, 53, 0.5)' }}>·</span>
        <span>命</span>
      </div>

      {/* 角落装饰 */}
      <div className="absolute top-6 left-6 w-16 h-16 opacity-20" style={{ borderTop: '2px solid #b8860b', borderLeft: '2px solid #b8860b' }} />
      <div className="absolute top-6 right-6 w-16 h-16 opacity-20" style={{ borderTop: '2px solid #b8860b', borderRight: '2px solid #b8860b' }} />
      <div className="absolute bottom-6 left-6 w-16 h-16 opacity-20" style={{ borderBottom: '2px solid #b8860b', borderLeft: '2px solid #b8860b' }} />
      <div className="absolute bottom-6 right-6 w-16 h-16 opacity-20" style={{ borderBottom: '2px solid #b8860b', borderRight: '2px solid #b8860b' }} />
    </div>
  );
}
