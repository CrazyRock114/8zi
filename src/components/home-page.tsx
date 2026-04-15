'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

interface HomePageProps {
  onStartCalculate: () => void;
  onViewExisting: () => void;
}

export function HomePage({ onStartCalculate, onViewExisting }: HomePageProps) {
  const [showIntro, setShowIntro] = useState(false);

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#e8e0d0] relative overflow-hidden">
      {/* 背景装饰 */}
      <div className="absolute inset-0 overflow-hidden">
        {/* 渐变光晕 */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#d4af37]/[0.03] rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-[#c41e3a]/[0.03] rounded-full blur-[100px]" />
        
        {/* 装饰性网格 */}
        <div 
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #d4af37 1px, transparent 0)`,
            backgroundSize: '60px 60px'
          }}
        />
      </div>

      {/* 主内容 */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* 顶部导航 */}
        <header className="flex justify-between items-center p-6">
          <div className="flex items-center gap-2">
            <svg className="w-6 h-6 text-[#d4af37]" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            <span className="text-lg font-medium text-[#d4af37] tracking-wider">命遇</span>
          </div>
          
          <button 
            onClick={() => setShowIntro(!showIntro)}
            className="text-sm text-[#a89f8a] hover:text-[#d4af37] transition-colors"
          >
            了解命遇
          </button>
        </header>

        {/* 核心区域 */}
        <main className="flex-1 flex flex-col items-center justify-center px-6 -mt-16">
          {/* 主标题区 */}
          <div className="text-center mb-12 animate-fade-in-up">
            <div className="mb-6">
              <svg
                className="w-20 h-20 mx-auto text-[#d4af37]/60 mb-6"
                viewBox="0 0 100 100"
                fill="currentColor"
              >
                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="1" />
                <path d="M50 5 A45 45 0 0 1 95 50" fill="none" stroke="currentColor" strokeWidth="1" />
                <path d="M95 50 A45 45 0 0 1 50 95" fill="none" stroke="currentColor" strokeWidth="1" />
                <path d="M50 95 A45 45 0 0 1 5 50" fill="none" stroke="currentColor" strokeWidth="1" />
                <path d="M5 50 A45 45 0 0 1 50 5" fill="none" stroke="currentColor" strokeWidth="1" />
              </svg>
            </div>
            
            <h1 className="text-4xl font-bold text-[#d4af37] mb-3 tracking-[0.4em]">
              命 遇
            </h1>
            <p className="text-[#a89f8a] text-lg">
              探索命运的智慧，照见人生的方向
            </p>
          </div>

          {/* 主要 CTA */}
          <div className="w-full max-w-sm space-y-4 animate-fade-in-up delay-300">
            <button
              onClick={onStartCalculate}
              className="w-full cinnabar-glow text-white font-medium py-4 px-8 rounded-xl transition-all duration-300"
            >
              <span className="flex items-center justify-center gap-3">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                解开你的八字密码
              </span>
            </button>

            {onViewExisting && (
              <button
                onClick={onViewExisting}
                className="w-full border border-[#d4af37]/30 text-[#d4af37] hover:bg-[#d4af37]/5 font-medium py-4 px-8 rounded-xl transition-all duration-300"
              >
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </span>
                我已有命盘，直接查看
              </button>
            )}
          </div>
        </main>

        {/* 底部功能入口 */}
        <footer className="p-6">
          <div className="grid grid-cols-3 gap-4">
            <Link href="/ai" className="glass-mystic rounded-xl p-4 text-center hover:border-[#d4af37]/40 transition-colors">
              <div className="text-2xl mb-2">🔮</div>
              <div className="text-sm text-[#d4af37]">AI命理师</div>
            </Link>
            <Link href="/academy" className="glass-mystic rounded-xl p-4 text-center hover:border-[#d4af37]/40 transition-colors">
              <div className="text-2xl mb-2">📜</div>
              <div className="text-sm text-[#d4af37]">命理学院</div>
            </Link>
            <Link href="/profile" className="glass-mystic rounded-xl p-4 text-center hover:border-[#d4af37]/40 transition-colors">
              <div className="text-2xl mb-2">👤</div>
              <div className="text-sm text-[#d4af37]">我的</div>
            </Link>
          </div>
        </footer>
      </div>

      {/* 介绍弹窗 */}
      {showIntro && (
        <div 
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6"
          onClick={() => setShowIntro(false)}
        >
          <div 
            className="bg-[#1a1a2e] rounded-2xl p-8 max-w-md w-full border border-[#d4af37]/20"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold text-[#d4af37] mb-4 text-center">关于命遇</h2>
            <div className="space-y-4 text-[#a89f8a]">
              <p>
                命遇，源自宋代子平术法，融合现代AI技术，为您提供专业的八字命理解读。
              </p>
              <p>
                我们相信：<strong className="text-[#e8e0d0]">命由天定，运由己造</strong>。
                了解命运，不是为了宿命，而是为了更好地把握人生方向。
              </p>
              <div className="border-t border-[#d4af37]/20 pt-4 mt-4">
                <p className="text-sm">
                  <span className="text-[#c41e3a]">⚠️</span> 本服务仅供娱乐参考，不构成人生决策依据。
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowIntro(false)}
              className="w-full mt-6 py-3 bg-[#d4af37]/10 text-[#d4af37] rounded-lg hover:bg-[#d4af37]/20 transition-colors"
            >
              我已知晓
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
