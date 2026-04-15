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
        const { data: { user } } = await getSupabaseClient().auth.getUser();
        
        if (!user) {
          throw new Error('请先登录');
        }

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

        router.push(`/profile/chart/${newChart.id}`);
      } else {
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
    <div className="min-h-screen single-container pb-8">
      {/* 顶部背景 - 紧凑设计 */}
      <div className="relative">
        <div className="h-20 bg-gradient-to-b from-rose-100/50 to-transparent" />
        <div className="absolute top-4 left-0 right-0 flex justify-center">
          <div className="text-3xl">🌟</div>
        </div>
      </div>

      {/* 主内容 - 单卡片 */}
      <div className="relative -mt-10">
        <div className="single-card">
          {/* 标题栏 */}
          <div className="single-section">
            <div className="flex items-center justify-between">
              <Link href="/profile" className="p-2 -ml-2 rounded-xl hover:bg-gray-100/50 transition-colors">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="#5a4a3a">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
              <h1 className="text-base font-medium" style={{ color: '#3d3429' }}>添加命盘</h1>
              <div className="w-9" />
            </div>
          </div>

          <div className="single-divider" />

          {/* 副标题 */}
          <div className="single-section text-center">
            <h2 className="text-base font-medium mb-1" style={{ color: '#3d3429' }}>为亲友测算</h2>
            <p className="text-sm" style={{ color: '#7a6f5d' }}>添加亲友的命盘，探索更多命运</p>
          </div>

          <div className="single-divider" />

          {error && (
            <>
              <div className="single-section">
                <div className="p-3 rounded-xl text-sm" style={{ background: 'rgba(220, 38, 38, 0.08)', color: '#dc2626' }}>
                  {error}
                </div>
              </div>
              <div className="single-divider" />
            </>
          )}

          {/* 命盘名称 */}
          <div className="single-section">
            <label className="text-xs mb-2 block" style={{ color: '#7a6f5d' }}>命盘名称</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="如：老公、妈妈、闺蜜"
              className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none"
              style={{ 
                background: 'rgba(184, 134, 11, 0.04)',
                border: '1px solid rgba(184, 134, 11, 0.12)',
                color: '#3d3429'
              }}
            />
            <p className="text-xs mt-2" style={{ color: '#a89f8a' }}>方便识别不同命盘</p>
          </div>

          <div className="single-divider" />

          {/* 出生日期 */}
          <div className="single-section">
            <label className="text-xs mb-2 block" style={{ color: '#7a6f5d' }}>出生日期</label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none"
              style={{ 
                background: 'rgba(184, 134, 11, 0.04)',
                border: '1px solid rgba(184, 134, 11, 0.12)',
                color: '#3d3429'
              }}
            />
          </div>

          <div className="single-divider" />

          {/* 出生时辰 */}
          <div className="single-section">
            <label className="text-xs mb-2 block" style={{ color: '#7a6f5d' }}>出生时辰</label>
            <select
              value={birthHour}
              onChange={(e) => setBirthHour(parseInt(e.target.value))}
              className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none appearance-none"
              style={{ 
                background: 'rgba(184, 134, 11, 0.04)',
                border: '1px solid rgba(184, 134, 11, 0.12)',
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

          <div className="single-divider" />

          {/* 性别 */}
          <div className="single-section">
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
                    border: gender === g ? '1px solid rgba(155, 35, 53, 0.2)' : '1px solid rgba(184, 134, 11, 0.12)',
                  }}
                >
                  {g === '男' ? '👨' : '👩'} {g}
                </button>
              ))}
            </div>
          </div>

          <div className="single-divider" />

          {/* 提交按钮 */}
          <div className="single-section">
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full py-3.5 rounded-xl text-white font-medium transition-all disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #9f1239, #be123c)' }}
            >
              {loading ? '测算中...' : '立即测算'}
            </button>
            <p className="text-xs text-center mt-3" style={{ color: '#a89f8a' }}>
              八字计算基于农历历法，精确到时辰
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
