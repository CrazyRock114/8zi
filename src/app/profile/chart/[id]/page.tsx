'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { isSupabaseConfigured, getSupabaseClient, mockCharts } from '@/lib/supabase';
import { BaziChart } from '@/lib/bazi';

interface UserChart {
  id: number;
  name: string;
  year_pillar: string;
  month_pillar: string;
  day_pillar: string;
  hour_pillar: string;
  birth_date: string;
  gender?: string;
  is_default: boolean;
  created_at: string;
}

const fiveElements = ['木', '火', '土', '金', '水'];
const elementEmoji: Record<string, string> = {
  '木': '🌲',
  '火': '🔥',
  '土': '🏔️',
  '金': '⚪',
  '水': '🌊',
};

export default function ChartDetailPage() {
  const router = useRouter();
  const params = useParams();
  const [chart, setChart] = useState<UserChart | null>(null);
  const [loading, setLoading] = useState(true);
  const [baziData, setBaziData] = useState<BaziChart | null>(null);

  const chartId = params?.id ? parseInt(params.id as string) : null;

  useEffect(() => {
    loadChart();
  }, [chartId]);

  const loadChart = async () => {
    if (!chartId) {
      setLoading(false);
      return;
    }

    try {
      if (isSupabaseConfigured) {
        const { data } = await getSupabaseClient()
          .from('user_charts')
          .select('*')
          .eq('id', chartId)
          .single();
        if (data) {
          setChart(data);
          calculateBazi(data.birth_date, data.gender || '男');
        }
      } else {
        const mockChart = mockCharts.find(c => c.id === chartId);
        if (mockChart) {
          setChart(mockChart);
          calculateBazi(mockChart.birth_date, '男');
        }
      }
    } catch (err) {
      console.error('Error loading chart:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateBazi = async (birthDate: string, gender: string) => {
    try {
      const response = await fetch('/api/bazi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          birthDate,
          birthHour: 12,
          gender,
        }),
      });
      const result = await response.json();
      if (result.success) {
        setBaziData(result.data.chart);
      }
    } catch (err) {
      console.error('Error calculating bazi:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center single-container">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm" style={{ color: '#7a6f5d' }}>命盘解读中...</p>
        </div>
      </div>
    );
  }

  if (!chart) {
    return (
      <div className="min-h-screen flex items-center justify-center single-container">
        <div className="single-card p-6 text-center mx-4">
          <div className="text-4xl mb-3">🔍</div>
          <p className="text-sm mb-4" style={{ color: '#7a6f5d' }}>未找到该命盘</p>
          <Link href="/profile" className="text-sm" style={{ color: '#9f1239' }}>
            返回我的
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen single-container pb-24">
      {/* 顶部背景 - 紧凑设计 */}
      <div className="relative">
        <div className="h-20 bg-gradient-to-b from-rose-100/50 to-transparent" />
        <div className="absolute top-0 left-0 right-0 h-14 opacity-30"
          style={{ background: 'radial-gradient(ellipse at center top, rgba(253, 186, 116, 0.4) 0%, transparent 70%)' }} />
      </div>

      {/* 主内容 - 单卡片 */}
      <div className="relative -mt-12">
        <div className="single-card">
          {/* 标题栏 */}
          <div className="single-section">
            <div className="flex items-center justify-between">
              <Link href="/profile" className="p-2 -ml-2 rounded-xl hover:bg-gray-100/50 transition-colors">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="#5a4a3a">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
              <h1 className="text-base font-medium" style={{ color: '#3d3429' }}>{chart.name}</h1>
              <Link href={`/profile/edit/${chart.id}`} className="p-2 -mr-2 rounded-xl hover:bg-gray-100/50 transition-colors">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="#7a6f5d">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </Link>
            </div>
          </div>

          <div className="single-divider" />

          {/* 四柱展示 */}
          <div className="single-section">
            <h2 className="text-sm font-medium mb-4" style={{ color: '#3d3429' }}>四柱八字</h2>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: '年柱', value: chart.year_pillar },
                { label: '月柱', value: chart.month_pillar },
                { label: '日柱', value: chart.day_pillar },
                { label: '时柱', value: chart.hour_pillar },
              ].map((pillar) => (
                <div key={pillar.label} className="text-center p-3 rounded-xl" style={{ background: 'rgba(155, 35, 53, 0.04)' }}>
                  <div className="text-xs mb-1" style={{ color: '#7a6f5d' }}>{pillar.label}</div>
                  <div className="text-lg font-medium" style={{ color: '#9f1239' }}>{pillar.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 五行分布 */}
          {baziData?.fiveElements && (
            <>
              <div className="single-divider" />
              <div className="single-section">
                <h2 className="text-sm font-medium mb-3" style={{ color: '#3d3429' }}>五行分布</h2>
                <div className="space-y-3">
                  {fiveElements.map((element) => {
                    const count = baziData.fiveElements[element] || 0;
                    const percentage = Math.min((count / 8) * 100, 100);
                    return (
                      <div key={element} className="flex items-center gap-3">
                        <span className="text-base w-6">{elementEmoji[element]}</span>
                        <span className="text-sm w-6" style={{ color: '#3d3429' }}>{element}</span>
                        <div className="flex-1 h-2.5 rounded-full overflow-hidden" style={{ background: 'rgba(184, 134, 11, 0.08)' }}>
                          <div 
                            className="h-full rounded-full transition-all"
                            style={{ 
                              width: `${percentage}%`,
                              background: 'linear-gradient(90deg, #b8860b, #d4a84b)'
                            }}
                          />
                        </div>
                        <span className="text-sm w-4 text-right font-medium" style={{ color: '#3d3429' }}>{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* 命局分析 */}
          {baziData && (
            <>
              <div className="single-divider" />
              <div className="single-section">
                <h2 className="text-sm font-medium mb-3" style={{ color: '#3d3429' }}>命局分析</h2>
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl text-center" style={{ background: 'rgba(155, 35, 53, 0.04)' }}>
                    <div className="text-xs mb-1" style={{ color: '#7a6f5d' }}>日主强弱</div>
                    <div className="text-sm font-medium" style={{ color: '#9f1239' }}>{baziData.dayLordStrength}</div>
                  </div>
                  <div className="p-3 rounded-xl text-center" style={{ background: 'rgba(184, 134, 11, 0.04)' }}>
                    <div className="text-xs mb-1" style={{ color: '#7a6f5d' }}>格局</div>
                    <div className="text-sm font-medium" style={{ color: '#b8860b' }}>{baziData.pattern}</div>
                  </div>
                  <div className="p-3 rounded-xl text-center" style={{ background: 'rgba(122, 111, 93, 0.04)' }}>
                    <div className="text-xs mb-1" style={{ color: '#7a6f5d' }}>用神</div>
                    <div className="text-sm font-medium" style={{ color: '#3d3429' }}>{baziData.usableGods?.join('、') || '待定'}</div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* AI解读引导 */}
      <div className="relative px-4 -mt-8">
        <div className="single-card">
          <div className="single-section">
            <div className="text-center mb-4">
              <h2 className="text-base font-medium mb-1" style={{ color: '#3d3429' }}>深入解读命运</h2>
              <p className="text-sm" style={{ color: '#7a6f5d' }}>让AI命理师为你指点迷津</p>
            </div>

            {/* AI命理师入口 */}
            <div className="grid grid-cols-2 gap-3">
              <Link 
                href={`/ai?chartId=${chart.id}&master=ziping`}
                className="p-4 rounded-xl text-center transition-all hover:bg-gray-50/50"
                style={{ background: 'rgba(155, 35, 53, 0.04)' }}
              >
                <div className="text-2xl mb-2">👤</div>
                <div className="text-sm font-medium mb-1" style={{ color: '#3d3429' }}>子平居士</div>
                <div className="text-xs" style={{ color: '#7a6f5d' }}>免费 · 格局判断</div>
              </Link>
              <Link 
                href={`/ai?chartId=${chart.id}&master=lingxi`}
                className="p-4 rounded-xl text-center transition-all hover:bg-gray-50/50"
                style={{ background: 'rgba(184, 134, 11, 0.04)' }}
              >
                <div className="text-2xl mb-2">🧙</div>
                <div className="text-sm font-medium mb-1" style={{ color: '#3d3429' }}>灵犀真人</div>
                <div className="text-xs" style={{ color: '#7a6f5d' }}>银卡 · 情感事业</div>
              </Link>
            </div>

            <p className="text-xs text-center mt-4" style={{ color: '#a89f8a' }}>
              点击上方命理师，开启专属解读之旅
            </p>
          </div>
        </div>
      </div>

      {/* 返回按钮 */}
      <div className="px-4 mt-4">
        <Link 
          href="/profile"
          className="block w-full py-3 text-center rounded-xl text-sm"
          style={{ background: 'rgba(122, 111, 93, 0.08)', color: '#7a6f5d' }}
        >
          返回我的
        </Link>
      </div>
    </div>
  );
}
