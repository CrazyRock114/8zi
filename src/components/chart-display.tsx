'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { type BaziChart } from '@/lib/bazi';

interface ChartDisplayProps {
  chart: BaziChart;
  analysis: {
    personality: string;
    strengths: string[];
    weaknesses: string[];
    suitableCareers: string[];
    advice: string;
  };
  onBack: () => void;
  onShare?: () => void;
  onUnlockFull?: () => void;
  onStartChat?: () => void;
}

export function ChartDisplay({ chart, analysis, onBack, onShare, onUnlockFull, onStartChat }: ChartDisplayProps) {
  const [showFullAnalysis, setShowFullAnalysis] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showScrollHint, setShowScrollHint] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);

  const elementColors: Record<string, string> = {
    '木': '#5d7a64',
    '火': '#c41e3a',
    '土': '#b8860b',
    '金': '#6b7a8a',
    '水': '#5a7a8a'
  };

  const elementEmojis: Record<string, string> = {
    '木': '🪵',
    '火': '🔥',
    '土': '⛰️',
    '金': '⚪',
    '水': '💧'
  };

  const fiveElements = chart.fiveElements;
  const maxCount = Math.max(...Object.values(fiveElements), 1);

  // 滚动到顶部
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // 显示下滑提示
    const timer = setTimeout(() => setShowScrollHint(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  // 监听滚动
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 100) {
        setHasScrolled(true);
        setShowScrollHint(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleShare = () => {
    const shareText = `我的命盘：${chart.yearPillar} · ${chart.monthPillar} · ${chart.dayPillar} · ${chart.hourPillar}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
    onShare?.();
  };

  return (
    <div 
      className="min-h-screen pb-32"
      style={{ background: 'linear-gradient(180deg, #faf6f0 0%, #f5ede3 100%)' }}
      ref={mainRef}
    >
      {/* 顶部导航 */}
      <header 
        className="sticky top-0 z-50 px-6 py-4 flex items-center backdrop-blur-lg"
        style={{ 
          background: 'rgba(250, 246, 240, 0.95)',
          borderBottom: '1px solid rgba(184, 134, 11, 0.1)'
        }}
      >
        <button onClick={onBack} className="p-2 rounded-full hover:bg-black/5">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="#5a4a3a">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="flex-1 text-center text-lg font-medium" style={{ color: '#3d3429' }}>我的命盘</h1>
        <button onClick={handleShare} className="p-2 rounded-full hover:bg-black/5">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="#b8860b">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
        </button>
      </header>

      {/* 复制成功提示 */}
      {copied && (
        <div 
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full text-sm"
          style={{ background: '#5d7a64', color: '#fff' }}
        >
          已复制到剪贴板
        </div>
      )}

      <main className="px-6 py-6 space-y-6">
        {/* 四柱命盘 */}
        <div 
          className="rounded-2xl p-6 animate-fade-in-up"
          style={{
            background: 'linear-gradient(135deg, rgba(26, 22, 18, 0.95) 0%, rgba(42, 35, 32, 0.95) 100%)',
            color: '#f5ede3'
          }}
        >
          <div className="text-center mb-6">
            <div className="text-sm mb-2 opacity-60">四柱八字</div>
            <div 
              className="text-2xl font-medium tracking-widest"
              style={{ color: '#d4a84b' }}
            >
              {chart.yearPillar} · {chart.monthPillar} · {chart.dayPillar} · {chart.hourPillar}
            </div>
            <div className="text-sm mt-2 opacity-60">
              {chart.nayin} · {chart.mingGong}宫
            </div>
          </div>

          {/* 命盘图示 */}
          <div className="relative flex justify-center mb-4">
            <div className="relative">
              {/* 外圈 */}
              <div 
                className="w-44 h-44 rounded-full flex items-center justify-center"
                style={{ 
                  border: '2px solid rgba(184, 134, 11, 0.3)',
                  background: 'rgba(0, 0, 0, 0.2)'
                }}
              >
                <div 
                  className="w-36 h-36 rounded-full flex items-center justify-center"
                  style={{ border: '1px solid rgba(184, 134, 11, 0.2)' }}
                >
                  <div className="text-center">
                    <div className="text-xs opacity-60">日主</div>
                    <div className="text-4xl" style={{ color: '#d4a84b' }}>{chart.dayStem}</div>
                    <div className="text-xs opacity-60 mt-1">{chart.dayBranch}时</div>
                  </div>
                </div>
              </div>
              
              {/* 四角标注 */}
              <div className="absolute -top-1 left-1/2 -translate-x-1/2 text-center">
                <div className="text-xs opacity-50">年柱</div>
                <div className="text-lg" style={{ color: '#f0d78c' }}>{chart.yearStem}{chart.yearBranch}</div>
              </div>
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-center">
                <div className="text-xs opacity-50">时柱</div>
                <div className="text-lg" style={{ color: '#f0d78c' }}>{chart.hourStem}{chart.hourBranch}</div>
              </div>
              <div className="absolute top-1/2 -left-1 -translate-y-1/2 text-center">
                <div className="text-xs opacity-50">月柱</div>
                <div className="text-lg" style={{ color: '#f0d78c' }}>{chart.monthStem}{chart.monthBranch}</div>
              </div>
              <div className="absolute top-1/2 -right-1 -translate-y-1/2 text-center">
                <div className="text-xs opacity-50">十神</div>
                <div className="text-sm" style={{ color: '#c41e3a' }}>{chart.tenGods.hour[0]}</div>
              </div>
            </div>
          </div>
        </div>

        {/* 五行分布 */}
        <div 
          className="rounded-2xl p-6 animate-fade-in-up"
          style={{ animationDelay: '0.1s' }}
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm" style={{ color: '#7a6f5d' }}>五行分布</span>
            <span 
              className="text-xs px-2 py-1 rounded-full"
              style={{ 
                background: 'rgba(184, 134, 11, 0.1)',
                color: '#8a6508'
              }}
            >
              {chart.dayMasterStrength}
            </span>
          </div>
          <div className="space-y-3">
            {Object.entries(fiveElements).map(([element, count]) => (
              <div key={element} className="flex items-center gap-3">
                <span className="w-6 text-center text-lg">{elementEmojis[element]}</span>
                <span 
                  className="w-6 font-medium text-sm"
                  style={{ color: elementColors[element] }}
                >
                  {element}
                </span>
                <div 
                  className="flex-1 h-2 rounded-full overflow-hidden"
                  style={{ background: 'rgba(184, 134, 11, 0.1)' }}
                >
                  <div 
                    className="h-full rounded-full"
                    style={{ 
                      width: `${(count / maxCount) * 100}%`,
                      background: elementColors[element],
                      transition: 'width 0.5s ease-out'
                    }}
                  />
                </div>
                <span className="w-6 text-right text-sm" style={{ color: '#a89f8a' }}>{count}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 text-center">
            <span className="text-sm" style={{ color: '#7a6f5d' }}>命局强弱：</span>
            <span className={`text-sm font-medium ${
              chart.dayMasterStrength === '强' ? 'text-[#5d7a64]' : 
              chart.dayMasterStrength === '弱' ? 'text-[#c41e3a]' : 'text-[#b8860b]'
            }`}>
              {chart.dayMasterStrength}
            </span>
          </div>
        </div>

        {/* 性格分析 */}
        <div 
          className="rounded-2xl p-6 animate-fade-in-up"
          style={{ animationDelay: '0.2s' }}
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xl">🧘</span>
            <span className="text-sm" style={{ color: '#7a6f5d' }}>性格特点</span>
          </div>
          <p className="leading-relaxed" style={{ color: '#3d3429' }}>
            {analysis.personality}
          </p>
          {analysis.strengths.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {analysis.strengths.map((strength, i) => (
                <span 
                  key={i} 
                  className="px-3 py-1 rounded-full text-xs"
                  style={{ 
                    background: 'rgba(184, 134, 11, 0.1)',
                    color: '#8a6508'
                  }}
                >
                  {strength}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* 神煞 */}
        {chart.shenshas.length > 0 && (
          <div 
            className="rounded-2xl p-6 animate-fade-in-up"
            style={{ animationDelay: '0.25s' }}
          >
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl">✨</span>
              <span className="text-sm" style={{ color: '#7a6f5d' }}>命带神煞</span>
            </div>
            <div className="flex flex-wrap gap-3">
              {chart.shenshas.map((shensha, i) => (
                <span 
                  key={i} 
                  className="px-4 py-2 rounded-lg text-sm"
                  style={{ 
                    background: 'rgba(155, 35, 53, 0.08)',
                    color: '#9b2335',
                    border: '1px solid rgba(155, 35, 53, 0.15)'
                  }}
                >
                  {shensha}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* AI命理师入口 */}
        <Link 
          href="/ai"
          className="block rounded-2xl p-5 transition-all hover:scale-[1.01]"
          style={{ 
            background: 'rgba(255, 255, 255, 0.9)',
            border: '1px solid rgba(184, 134, 11, 0.2)',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.05)'
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div 
                className="w-14 h-14 rounded-full flex items-center justify-center text-2xl"
                style={{ background: 'linear-gradient(135deg, #9b2335 0%, #c41e3a 100%)' }}
              >
                🔮
              </div>
              <div>
                <h3 className="font-medium" style={{ color: '#3d3429' }}>向AI命理师提问</h3>
                <p className="text-sm" style={{ color: '#7a6f5d' }}>子平居士为你深度解读</p>
              </div>
            </div>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="#b8860b">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </Link>

        {/* 付费解锁区 */}
        {!showFullAnalysis && (
          <div 
            className="rounded-2xl p-6 text-center animate-fade-in-up"
            style={{ 
              background: 'rgba(255, 255, 255, 0.9)',
              border: '1px solid rgba(184, 134, 11, 0.2)',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.05)'
            }}
          >
            <div className="text-2xl mb-2">🔮</div>
            <h3 className="text-lg font-medium mb-2" style={{ color: '#9b2335' }}>深入解读</h3>
            <p className="text-sm mb-4" style={{ color: '#7a6f5d' }}>
              解锁完整命盘分析，包含事业、情感、财富、大运详解
            </p>
            <button 
              onClick={() => {
                if (onUnlockFull) {
                  onUnlockFull();
                } else {
                  setShowFullAnalysis(true);
                }
              }}
              className="w-full cinnabar-glow text-white py-3 rounded-xl font-medium"
            >
              ¥29.9 解锁完整报告
            </button>
            <p className="text-xs mt-2" style={{ color: '#a89f8a' }}>
              银卡会员免费 · 立即开通
            </p>
          </div>
        )}

        {/* 完整分析（付费后） */}
        {showFullAnalysis && (
          <div className="space-y-4 animate-fade-in-up">
            {[
              { icon: '💼', title: '事业篇', content: '你的事业宫坐辰土，与日主相扶。在教育、文化领域有天赋展现。木火年份事业攀升明显，如2025年、2028年注意把握机遇。适宜从事教育培训、文字创作、金融投资等与火土相关的行业。', tips: ['适宜行业：教育、文化、金融', '关键年份：2025、2028'] },
              { icon: '💰', title: '财富篇', content: '财星为壬水落于时支，暗示财运与晚年积累有关。偏财运势较好，可尝试稳健投资。土为财库，宜在本地发展，忌盲目向外扩张。35-40岁是财富快速增长期。', tips: ['理财特点：宜稳不宜激进', '财富高峰：35-40岁'] },
              { icon: '❤️', title: '情感篇', content: '配偶宫为辰，与日主比和，感情稳定。木火旺相之年姻缘运佳。单身的你宜把握春夏之交，已婚者需注意沟通。理想伴侣为木、火命人，桃花方位在正北、正东方。', tips: ['理想伴侣：木、火命人为佳', '桃花方位：正北、正东'] }
            ].map((item, i) => (
              <div 
                key={i}
                className="rounded-2xl p-6"
                style={{
                  background: 'rgba(255, 255, 255, 0.9)',
                  border: '1px solid rgba(184, 134, 11, 0.15)'
                }}
              >
                <h3 className="text-lg font-medium mb-3 flex items-center gap-2" style={{ color: '#9b2335' }}>
                  <span>{item.icon}</span> {item.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: '#5a4a3a' }}>{item.content}</p>
                <div className="mt-3 space-y-2">
                  {item.tips.map((tip, j) => (
                    <div key={j} className="flex justify-between text-sm">
                      <span style={{ color: '#a89f8a' }}>{tip.split('：')[0]}</span>
                      <span style={{ color: '#5a4a3a' }}>{tip.split('：')[1]}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs mt-3" style={{ color: '#a89f8a' }}>📖 出处：《渊海子平》</p>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* 底部下滑提示浮标 */}
      {showScrollHint && !hasScrolled && (
        <div 
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 animate-bounce-in"
        >
          <div 
            className="flex items-center gap-2 px-4 py-2 rounded-full shadow-lg"
            style={{ 
              background: 'rgba(26, 22, 18, 0.9)',
              backdropFilter: 'blur(10px)'
            }}
          >
            <span className="text-sm" style={{ color: '#d4a84b' }}>继续下滑查看更多解读</span>
            <svg className="w-4 h-4 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="#d4a84b">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </div>
      )}

      {/* 底部提示 */}
      <div className="px-6 py-4 text-center">
        <p className="text-xs" style={{ color: '#a89f8a' }}>
          ⚠️ 本测算仅供娱乐参考，不构成决策依据
        </p>
      </div>
    </div>
  );
}
