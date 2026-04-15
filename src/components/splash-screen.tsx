'use client';

import { useState, useEffect } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(onComplete, 800);
    }, 2500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#0a0a0f] via-[#1a1a2e] to-[#0a0a0f] transition-opacity duration-800 ${fadeOut ? 'opacity-0' : 'opacity-100'}`}
    >
      {/* 装饰性光晕 */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#d4af37]/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-[#c41e3a]/5 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* 中央内容 */}
      <div className="relative z-10 text-center">
        {/* 八卦符号 */}
        <div className="mb-8 animate-float">
          <svg
            className="w-32 h-32 mx-auto text-[#d4af37]"
            viewBox="0 0 100 100"
            fill="currentColor"
          >
            {/* 简化八卦符号 */}
            <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M50 2 A48 48 0 0 1 98 50" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M98 50 A48 48 0 0 1 50 98" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M50 98 A48 48 0 0 1 2 50" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M2 50 A48 48 0 0 1 50 2" fill="none" stroke="currentColor" strokeWidth="2" />
            {/* 阴阳鱼 */}
            <circle cx="50" cy="50" r="20" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="50" cy="40" r="8" fill="currentColor" />
            <circle cx="50" cy="60" r="8" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </div>

        {/* 品牌名称 */}
        <h1 className="text-5xl font-bold text-[#d4af37] mb-3 tracking-[0.3em] animate-fade-in-up">
          命 遇
        </h1>
        
        {/* 副标题 */}
        <p className="text-lg text-[#a89f8a] mb-8 animate-fade-in-up delay-500">
          探索命运的智慧
        </p>

        {/* 加载动画 */}
        <div className="flex justify-center gap-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-2 h-2 bg-[#d4af37] rounded-full animate-bounce"
              style={{ animationDelay: `${i * 150}ms` }}
            />
          ))}
        </div>
      </div>

      {/* 底部装饰 */}
      <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-4 text-[#d4af37]/30 text-xs tracking-widest">
        <span>天</span>
        <span>·</span>
        <span>地</span>
        <span>·</span>
        <span>人</span>
        <span>·</span>
        <span>命</span>
      </div>
    </div>
  );
}
