'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { isSupabaseConfigured, getSupabaseClient } from '@/lib/supabase';

export default function NewChartPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [birthHour, setBirthHour] = useState(12);
  const [gender, setGender] = useState('男');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const hours = Array.from({ length: 24 }, (_, i) => i);

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError('请输入命盘名称');
      return;
    }
    if (!birthDate) {
      setError('请选择出生日期');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // 计算八字
      const response = await fetch('/api/bazi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          birthDate,
          birthHour,
          gender,
        }),
      });
      const result = await response.json();

      if (!result.success) {
        throw new Error('八字计算失败');
      }

      const baziData = result.data.chart;

      if (isSupabaseConfigured) {
        // 获取当前用户
        const { data: { user } } = await getSupabaseClient().auth.getUser();
        
        if (!user) {
          throw new Error('请先登录');
        }

        // 创建新命盘
        const { data: newChart, error: insertError } = await getSupabaseClient()
          .from('user_charts')
          .insert({
            user_id: user.id,
            name: name.trim(),
            birth_date: birthDate,
            birth_hour: birthHour,
            gender,
            year_pillar: baziData.yearPillar,
            month_pillar: baziData.monthPillar,
            day_pillar: baziData.dayPillar,
            hour_pillar: baziData.hourPillar,
            is_default: false,
          })
          .select()
          .single();

        if (insertError) throw insertError;

        // 跳转到新命盘详情页
        router.push(`/profile/chart/${newChart.id}`);
      } else {
        // 演示模式：从 mockCharts 获取最大 id 然后 +1
        const mockId = Date.now();
        router.push(`/profile/chart/${mockId}`);
      }
    } catch (err: unknown) {
      console.error('Error creating chart:', err);
      setError(err instanceof Error ? err.message : '创建失败，请重试');
    } finally {
      setLoading(false);
    }
  };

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
        <h1 className="text-base font-medium" style={{ color: '#3d3429' }}>添加命盘</h1>
        <div className="w-10" />
      </header>

      {/* 标题 */}
      <div className="relative z-10 px-5 pt-4 pb-6">
        <div className="text-center">
          <div className="text-4xl mb-2">🌟</div>
          <h2 className="text-lg font-light" style={{ color: '#3d3429' }}>为亲友测算</h2>
          <p className="text-sm" style={{ color: '#7a6f5d' }}>添加亲友的命盘，探索更多命运</p>
        </div>
      </div>

      {/* 表单 */}
      <main className="relative z-10 px-5 pb-8">
        {error && (
          <div className="mb-4 p-3 rounded-xl text-sm" style={{ background: 'rgba(220, 38, 38, 0.1)', color: '#dc2626' }}>
            {error}
          </div>
        )}

        <div className="space-y-4">
          {/* 命盘名称 */}
          <div className="glass-card p-4">
            <label className="text-xs mb-2 block" style={{ color: '#7a6f5d' }}>命盘名称</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="如：老公、妈妈、闺蜜"
              className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none"
              style={{ 
                background: 'rgba(184, 134, 11, 0.05)',
                border: '1px solid rgba(184, 134, 11, 0.15)',
                color: '#3d3429'
              }}
            />
            <p className="text-xs mt-2" style={{ color: '#a89f8a' }}>方便识别不同命盘</p>
          </div>

          {/* 出生日期 */}
          <div className="glass-card p-4">
            <label className="text-xs mb-2 block" style={{ color: '#7a6f5d' }}>出生日期</label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none"
              style={{ 
                background: 'rgba(184, 134, 11, 0.05)',
                border: '1px solid rgba(184, 134, 11, 0.15)',
                color: '#3d3429'
              }}
            />
          </div>

          {/* 出生时辰 */}
          <div className="glass-card p-4">
            <label className="text-xs mb-2 block" style={{ color: '#7a6f5d' }}>出生时辰</label>
            <select
              value={birthHour}
              onChange={(e) => setBirthHour(parseInt(e.target.value))}
              className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none appearance-none"
              style={{ 
                background: 'rgba(184, 134, 11, 0.05)',
                border: '1px solid rgba(184, 134, 11, 0.15)',
                color: '#3d3429'
              }}
            >
              {hours.map((h) => (
                <option key={h} value={h}>
                  {h.toString().padStart(2, '0')}:00 - {h.toString().padStart(2, '0')}:59
                </option>
              ))}
            </select>
            <p className="text-xs mt-2" style={{ color: '#a89f8a' }}>选择大致时辰即可，如不确定可选择中午12点</p>
          </div>

          {/* 性别 */}
          <div className="glass-card p-4">
            <label className="text-xs mb-2 block" style={{ color: '#7a6f5d' }}>性别</label>
            <div className="flex gap-3">
              {['男', '女'].map((g) => (
                <button
                  key={g}
                  onClick={() => setGender(g)}
                  className="flex-1 py-3 rounded-xl text-sm font-medium transition-all"
                  style={{
                    background: gender === g ? 'rgba(155, 35, 53, 0.08)' : 'rgba(184, 134, 11, 0.05)',
                    color: gender === g ? '#9f1239' : '#7a6f5d',
                    border: gender === g ? '1px solid rgba(155, 35, 53, 0.2)' : '1px solid rgba(184, 134, 11, 0.15)',
                  }}
                >
                  {g === '男' ? '👨' : '👩'} {g}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 提交按钮 */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full mt-6 py-3.5 rounded-xl text-white font-medium transition-all disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #9f1239, #be123c)' }}
        >
          {loading ? '测算中...' : '立即测算'}
        </button>

        <p className="text-xs text-center mt-4" style={{ color: '#a89f8a' }}>
          八字计算基于农历历法，精确到时辰
        </p>
      </main>
    </div>
  );
}
