'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';

export default function NewChartPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [birthHour, setBirthHour] = useState(12);
  const [gender, setGender] = useState('男');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const hours = Array.from({ length: 24 }, (_, i) => i);

  const handleCreate = async () => {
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
        const { data: userData } = await getSupabaseClient().auth.getUser();
        if (!userData.user) {
          throw new Error('请先登录');
        }

        const { data: existingCharts } = await getSupabaseClient()
          .from('user_charts')
          .select('id')
          .eq('user_id', userData.user.id);

        const { data: newChart, error: insertError } = await getSupabaseClient()
          .from('user_charts')
          .insert({
            user_id: userData.user.id,
            name: name.trim(),
            birth_date: birthDate,
            birth_hour: birthHour,
            gender,
            year_pillar: baziData.yearPillar,
            month_pillar: baziData.monthPillar,
            day_pillar: baziData.dayPillar,
            hour_pillar: baziData.hourPillar,
            is_default: existingCharts?.length === 0,
          })
          .select()
          .single();

        if (insertError) throw insertError;
        router.push(`/profile/chart/${newChart.id}`);
      } else {
        const mockId = Date.now();
        router.push(`/profile/chart/${mockId}?demo=true`);
      }
    } catch (err: any) {
      console.error('Error creating chart:', err);
      setError(err.message || '创建失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen min-container pb-8">
      {/* 顶部背景 */}
      <div className="relative">
        <div className="h-16 bg-gradient-to-b from-rose-100/50 to-transparent" />
      </div>

      {/* 页面标题 */}
      <div className="px-4 -mt-10 mb-4">
        <div className="flex items-center justify-between">
          <Link href="/profile" className="p-2 rounded-xl" style={{ background: 'rgba(255,255,255,0.8)' }}>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="#5a4a3a">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-base font-medium" style={{ color: '#3d3429' }}>新建命盘</h1>
          <div className="w-9" />
        </div>
      </div>

      {error && (
        <div className="min-section">
          <div className="p-3 rounded-xl text-sm" style={{ background: 'rgba(220, 38, 38, 0.08)', color: '#dc2626' }}>
            {error}
          </div>
        </div>
      )}

      {/* 命盘名称 */}
      <div className="min-section">
        <label className="text-xs mb-2 block" style={{ color: '#7a6f5d' }}>命盘名称</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="如：我的命盘、老公的命盘"
          className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none"
          style={{ 
            background: 'rgba(184, 134, 11, 0.04)',
            border: '1px solid rgba(184, 134, 11, 0.08)',
            color: '#3d3429'
          }}
        />
      </div>

      {/* 出生日期 */}
      <div className="min-section">
        <label className="text-xs mb-2 block" style={{ color: '#7a6f5d' }}>出生日期</label>
        <input
          type="date"
          value={birthDate}
          onChange={(e) => setBirthDate(e.target.value)}
          className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none"
          style={{ 
            background: 'rgba(184, 134, 11, 0.04)',
            border: '1px solid rgba(184, 134, 11, 0.08)',
            color: '#3d3429'
          }}
        />
      </div>

      {/* 出生时辰 */}
      <div className="min-section">
        <label className="text-xs mb-2 block" style={{ color: '#7a6f5d' }}>出生时辰</label>
        <select
          value={birthHour}
          onChange={(e) => setBirthHour(parseInt(e.target.value))}
          className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none appearance-none"
          style={{ 
            background: 'rgba(184, 134, 11, 0.04)',
            border: '1px solid rgba(184, 134, 11, 0.08)',
            color: '#3d3429'
          }}
        >
          {hours.map((h) => (
            <option key={h} value={h}>
              {h.toString().padStart(2, '0')}:00 - {h.toString().padStart(2, '0')}:59
            </option>
          ))}
        </select>
      </div>

      {/* 性别 */}
      <div className="min-section">
        <label className="text-xs mb-2 block" style={{ color: '#7a6f5d' }}>性别</label>
        <div className="flex gap-3">
          {['男', '女'].map((g) => (
            <button
              key={g}
              onClick={() => setGender(g)}
              className="flex-1 py-3 rounded-xl text-sm font-medium transition-all"
              style={{
                background: gender === g ? 'rgba(155, 35, 53, 0.08)' : 'rgba(184, 134, 11, 0.04)',
                color: gender === g ? '#9f1239' : '#7a6f5d',
                border: gender === g ? '1px solid rgba(155, 35, 53, 0.15)' : '1px solid rgba(184, 134, 11, 0.08)',
              }}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* 创建按钮 */}
      <div className="min-section">
        <button
          onClick={handleCreate}
          disabled={loading}
          className="w-full py-3.5 rounded-xl text-white font-medium transition-all disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #9f1239, #be123c)' }}
        >
          {loading ? '创建中...' : '创建命盘'}
        </button>
        <p className="text-xs text-center mt-3" style={{ color: '#a89f8a' }}>
          创建后可根据八字排盘进行分析解读
        </p>
      </div>
    </div>
  );
}
