'use client';

import { useState } from 'react';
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
}

export function ChartDisplay({ chart, analysis, onBack, onShare, onUnlockFull }: ChartDisplayProps) {
  const [showFullAnalysis, setShowFullAnalysis] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'career' | 'love' | 'wealth'>('overview');

  const elementColors: Record<string, string> = {
    '木': 'text-green-500',
    '火': 'text-red-500',
    '土': 'text-yellow-600',
    '金': 'text-gray-400',
    '水': 'text-blue-500'
  };

  const elementEmojis: Record<string, string> = {
    '木': '🪵',
    '火': '🔥',
    '土': '🏔️',
    '金': '⚪',
    '水': '💧'
  };

  const fiveElements = chart.fiveElements;
  const maxCount = Math.max(...Object.values(fiveElements), 1);

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#e8e0d0]">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-50 glass-mystic px-6 py-4 flex items-center justify-between">
        <button onClick={onBack} className="text-[#a89f8a] hover:text-[#d4af37] transition-colors">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-lg font-medium">我的命盘</h1>
        <button onClick={onShare} className="text-[#d4af37] hover:text-[#d4af37]/80 transition-colors">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
        </button>
      </header>

      <main className="px-6 py-6 space-y-6">
        {/* 四柱命盘 */}
        <div className="glass-mystic rounded-2xl p-6 animate-fade-in-up">
          <div className="text-center mb-6">
            <div className="text-sm text-[#a89f8a] mb-2">四柱八字</div>
            <div className="text-2xl font-medium text-[#d4af37] tracking-widest">
              {chart.yearPillar} · {chart.monthPillar} · {chart.dayPillar} · {chart.hourPillar}
            </div>
            <div className="text-sm text-[#a89f8a] mt-2">
              {chart.nayin} · {chart.mingGong}宫
            </div>
          </div>

          {/* 命盘图示 */}
          <div className="relative">
            <div className="flex justify-center mb-4">
              <div className="relative">
                {/* 外圈 */}
                <div className="w-48 h-48 rounded-full border border-[#d4af37]/30 flex items-center justify-center">
                  <div className="w-36 h-36 rounded-full border border-[#d4af37]/20 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-sm text-[#a89f8a]">日主</div>
                      <div className="text-3xl text-[#d4af37]">{chart.dayStem}</div>
                      <div className="text-xs text-[#a89f8a] mt-1">{chart.dayBranch}时</div>
                    </div>
                  </div>
                </div>
                
                {/* 四角标注 */}
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 text-center">
                  <div className="text-xs text-[#a89f8a]">年柱</div>
                  <div className="text-lg text-[#d4af37]">{chart.yearStem}{chart.yearBranch}</div>
                </div>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-center">
                  <div className="text-xs text-[#a89f8a]">时柱</div>
                  <div className="text-lg text-[#d4af37]">{chart.hourStem}{chart.hourBranch}</div>
                </div>
                <div className="absolute top-1/2 -left-2 -translate-y-1/2 text-center">
                  <div className="text-xs text-[#a89f8a]">月柱</div>
                  <div className="text-lg text-[#d4af37]">{chart.monthStem}{chart.monthBranch}</div>
                </div>
                <div className="absolute top-1/2 -right-2 -translate-y-1/2 text-center">
                  <div className="text-xs text-[#a89f8a]">十神</div>
                  <div className="text-sm text-[#c41e3a]">{chart.tenGods.hour[0]}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 五行分布 */}
        <div className="glass-mystic rounded-2xl p-6 animate-fade-in-up delay-100">
          <div className="text-sm text-[#a89f8a] mb-4">五行分布</div>
          <div className="space-y-3">
            {Object.entries(fiveElements).map(([element, count]) => (
              <div key={element} className="flex items-center gap-3">
                <span className="w-6 text-center">{elementEmojis[element]}</span>
                <span className={`w-8 ${elementColors[element]}`}>{element}</span>
                <div className="flex-1 h-2 bg-[#1a1a2e] rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${elementColors[element].replace('text-', 'bg-')}`}
                    style={{ width: `${(count / maxCount) * 100}%`, transition: 'width 0.5s ease-out' }}
                  />
                </div>
                <span className="w-6 text-right text-sm text-[#a89f8a]">{count}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 text-center">
            <span className="text-sm text-[#a89f8a]">命局强弱：</span>
            <span className={`text-sm font-medium ${
              chart.dayMasterStrength === '强' ? 'text-green-500' : 
              chart.dayMasterStrength === '弱' ? 'text-red-500' : 'text-yellow-500'
            }`}>
              {chart.dayMasterStrength}
            </span>
          </div>
        </div>

        {/* 性格分析 */}
        <div className="glass-mystic rounded-2xl p-6 animate-fade-in-up delay-200">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xl">🧘</span>
            <span className="text-sm text-[#a89f8a]">性格特点</span>
          </div>
          <p className="text-[#e8e0d0] leading-relaxed">
            {analysis.personality}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {analysis.strengths.map((strength, i) => (
              <span key={i} className="px-3 py-1 bg-[#d4af37]/10 text-[#d4af37] rounded-full text-xs">
                {strength}
              </span>
            ))}
          </div>
        </div>

        {/* 神煞 */}
        {chart.shenshas.length > 0 && (
          <div className="glass-mystic rounded-2xl p-6 animate-fade-in-up delay-300">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl">✨</span>
              <span className="text-sm text-[#a89f8a]">命带神煞</span>
            </div>
            <div className="flex flex-wrap gap-3">
              {chart.shenshas.map((shensha, i) => (
                <span key={i} className="px-4 py-2 bg-[#c41e3a]/10 text-[#c41e3a] rounded-lg text-sm border border-[#c41e3a]/20">
                  {shensha}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 付费解锁区 */}
        {!showFullAnalysis && (
          <div className="glass-mystic rounded-2xl p-6 border border-[#d4af37]/20 animate-fade-in-up delay-300">
            <div className="text-center">
              <div className="text-2xl mb-2">🔮</div>
              <h3 className="text-lg font-medium text-[#d4af37] mb-2">深入解读</h3>
              <p className="text-sm text-[#a89f8a] mb-4">
                解锁完整命盘分析，包含事业、情感、财富、大运详解
              </p>
              <button 
                onClick={onUnlockFull}
                className="w-full cinnabar-glow text-white py-3 rounded-xl font-medium"
              >
                ¥29.9 解锁完整报告
              </button>
              <p className="text-xs text-[#a89f8a] mt-2">
                银卡会员免费 · 立即开通
              </p>
            </div>
          </div>
        )}

        {/* 完整分析（付费后） */}
        {showFullAnalysis && (
          <div className="space-y-4 animate-fade-in-up">
            <div className="glass-mystic rounded-2xl p-6">
              <h3 className="text-lg font-medium text-[#d4af37] mb-4">💼 事业篇</h3>
              <p className="text-[#a89f8a] text-sm leading-relaxed">
                你的事业宫坐{chart.monthBranch}，与日主关系密切...（此处为示例内容）
              </p>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-[#a89f8a]">适宜行业</span>
                  <span className="text-[#e8e0d0]">教育、文化、金融</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#a89f8a]">关键年份</span>
                  <span className="text-[#e8e0d0]">2025、2028、2032</span>
                </div>
              </div>
              <p className="text-xs text-[#a89f8a] mt-3">📖 出处：《渊海子平·论正印》</p>
            </div>

            <div className="glass-mystic rounded-2xl p-6">
              <h3 className="text-lg font-medium text-[#d4af37] mb-4">💰 财富篇</h3>
              <p className="text-[#a89f8a] text-sm leading-relaxed">
                财星为{chart.hourStem}落于时支，暗示财运...（此处为示例内容）
              </p>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-[#a89f8a]">财富高峰</span>
                  <span className="text-[#e8e0d0]">35-40岁、50-55岁</span>
                </div>
              </div>
              <p className="text-xs text-[#a89f8a] mt-3">📖 出处：《三命通会·论财》</p>
            </div>

            <div className="glass-mystic rounded-2xl p-6">
              <h3 className="text-lg font-medium text-[#d4af37] mb-4">❤️ 情感篇</h3>
              <p className="text-[#a89f8a] text-sm leading-relaxed">
                配偶宫为{chart.dayBranch}，与日主{chart.dayMasterStrength}...（此处为示例内容）
              </p>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-[#a89f8a]">理想伴侣</span>
                  <span className="text-[#e8e0d0]">木、火命人为佳</span>
                </div>
              </div>
              <p className="text-xs text-[#a89f8a] mt-3">📖 出处：《滴天髓·配偶宫论》</p>
            </div>
          </div>
        )}

        {/* AI命理师入口 */}
        <Link 
          href="/ai"
          className="block glass-mystic rounded-2xl p-6 border border-[#d4af37]/20 hover:border-[#d4af37]/40 transition-colors animate-fade-in-up delay-400"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#d4af37] to-[#c41e3a] flex items-center justify-center text-2xl">
                🧙
              </div>
              <div>
                <h3 className="font-medium text-[#d4af37]">向AI命理师提问</h3>
                <p className="text-sm text-[#a89f8a]">子平居士为你深度解读</p>
              </div>
            </div>
            <svg className="w-5 h-5 text-[#d4af37]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </Link>
      </main>

      {/* 底部提示 */}
      <div className="px-6 py-4 text-center">
        <p className="text-xs text-[#a89f8a]">
          ⚠️ 本测算仅供娱乐参考，不构成决策依据
        </p>
      </div>
    </div>
  );
}
