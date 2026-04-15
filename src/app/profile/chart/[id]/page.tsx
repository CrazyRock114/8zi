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
      // 尝试从 Supabase 加载
      if (isSupabaseConfigured) {
        const { data } = await getSupabaseClient()
          .from('user_charts')
          .select('*')
          .eq('id', chartId)
          .single();
        if (data) {
          setChart(data);
          // 计算八字数据
          calculateBazi(data.birth_date, data.gender || '男');
        }
      } else {
        // 演示模式：从 mockCharts 查找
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
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm" style={{ color: '#7a6f5d' }}>命盘解读中...</p>
        </div>
      </div>
    );
  }

  if (!chart) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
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
    <div className="min-h-screen relative">
      {/* 背景 */}
      <div className="absolute inset-0 bg-gradient-to-b from-rose-50/80 via-amber-50/50 to-white" />
      
      {/* 光晕 */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[400px] h-[300px] rounded-full opacity-30 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(253, 186, 116, 0.5) 0%, rgba(253, 186, 116, 0) 70%)' }} />

      {/* 顶部导航 */}
      <header className="relative z-10 flex items-center justify-between px-5 py-4">
        <Link href="/profile" className="p-2 -ml-2 rounded-xl hover:bg-white/50 transition-colors">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="#5a4a3a">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-base font-medium" style={{ color: '#3d3429' }}>{chart.name}</h1>
        <Link href={`/profile/edit/${chart.id}`} className="p-2 -mr-2 rounded-xl hover:bg-white/50 transition-colors">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="#7a6f5d">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </Link>
      </header>

      {/* 内容 */}
      <main className="relative z-10 px-5 pb-8">
        {/* 四柱展示 */}
        <div className="glass-card p-5 mb-4">
          <h2 className="text-sm font-medium mb-4" style={{ color: '#3d3429' }}>四柱八字</h2>
          <div className="grid grid-cols-4 gap-2">
            {[
              { label: '年柱', value: chart.year_pillar },
              { label: '月柱', value: chart.month_pillar },
              { label: '日柱', value: chart.day_pillar },
              { label: '时柱', value: chart.hour_pillar },
            ].map((pillar) => (
              <div key={pillar.label} className="text-center">
                <div className="text-xs mb-1" style={{ color: '#7a6f5d' }}>{pillar.label}</div>
                <div className="text-lg font-medium" style={{ color: '#9f1239' }}>{pillar.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 五行分布 */}
        {baziData?.fiveElements && (
          <div className="glass-card p-5 mb-4">
            <h2 className="text-sm font-medium mb-3" style={{ color: '#3d3429' }}>五行分布</h2>
            <div className="space-y-2">
              {fiveElements.map((element) => {
                const count = baziData.fiveElements[element] || 0;
                const percentage = (count / 8) * 100;
                return (
                  <div key={element} className="flex items-center gap-3">
                    <span className="text-base w-6">{elementEmoji[element]}</span>
                    <span className="text-sm w-6" style={{ color: '#3d3429' }}>{element}</span>
                    <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'rgba(184, 134, 11, 0.1)' }}>
                      <div 
                        className="h-full rounded-full transition-all"
                        style={{ 
                          width: `${percentage}%`,
                          background: 'linear-gradient(90deg, #b8860b, #d4a84b)'
                        }}
                      />
                    </div>
                    <span className="text-xs w-4 text-right" style={{ color: '#7a6f5d' }}>{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 命局分析 */}
        {baziData && (
          <div className="glass-card p-5 mb-6">
            <h2 className="text-sm font-medium mb-3" style={{ color: '#3d3429' }}>命局分析</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm" style={{ color: '#7a6f5d' }}>日主强弱</span>
                <span className="text-sm font-medium" style={{ color: '#9f1239' }}>{baziData.dayLordStrength}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm" style={{ color: '#7a6f5d' }}>格局</span>
                <span className="text-sm font-medium" style={{ color: '#9f1239' }}>{baziData.pattern}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm" style={{ color: '#7a6f5d' }}>用神</span>
                <span className="text-sm font-medium" style={{ color: '#9f1239' }}>{baziData.usableGods?.join('、') || '待定'}</span>
              </div>
            </div>
          </div>
        )}

        {/* 解读引导 */}
        <div className="text-center mb-6">
          <h2 className="text-lg font-light mb-2" style={{ color: '#3d3429' }}>深入解读命运</h2>
          <p className="text-sm mb-4" style={{ color: '#7a6f5d' }}>让AI命理师为你指点迷津</p>
        </div>

        {/* AI命理师入口 */}
        <div className="grid grid-cols-2 gap-3">
          <Link 
            href={`/ai?chartId=${chart.id}&master=ziping`}
            className="glass-card p-4 text-center card-hover"
          >
            <div className="text-2xl mb-2">👤</div>
            <div className="text-sm font-medium mb-1" style={{ color: '#3d3429' }}>子平居士</div>
            <div className="text-xs" style={{ color: '#7a6f5d' }}>免费·格局判断</div>
          </Link>
          <Link 
            href={`/ai?chartId=${chart.id}&master=lingxi`}
            className="glass-card p-4 text-center card-hover"
          >
            <div className="text-2xl mb-2">🧙</div>
            <div className="text-sm font-medium mb-1" style={{ color: '#3d3429' }}>灵犀真人</div>
            <div className="text-xs" style={{ color: '#7a6f5d' }}>银卡·情感事业</div>
          </Link>
        </div>

        <p className="text-xs text-center mt-4" style={{ color: '#a89f8a' }}>
          点击上方命理师，开启专属解读之旅
        </p>
      </main>
    </div>
  );
}
