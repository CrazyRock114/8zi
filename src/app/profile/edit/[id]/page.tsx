'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { isSupabaseConfigured, getSupabaseClient, mockCharts } from '@/lib/supabase';

interface UserChart {
  id: number;
  name: string;
  year_pillar: string;
  month_pillar: string;
  day_pillar: string;
  hour_pillar: string;
  birth_date: string;
  gender: string;
  birth_hour: number;
  is_default: boolean;
}

export default function EditChartPage() {
  const router = useRouter();
  const params = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [chart, setChart] = useState<UserChart | null>(null);
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [birthHour, setBirthHour] = useState(12);
  const [gender, setGender] = useState('男');
  const [error, setError] = useState('');

  const chartId = params?.id ? parseInt(params.id as string) : null;

  const hours = Array.from({ length: 24 }, (_, i) => i);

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
          setName(data.name);
          setBirthDate(data.birth_date);
          setBirthHour(data.birth_hour || 12);
          setGender(data.gender || '男');
        }
      } else {
        const mockChart = mockCharts.find(c => c.id === chartId);
        if (mockChart) {
          setChart(mockChart as UserChart);
          setName(mockChart.name);
          setBirthDate(mockChart.birth_date);
          setBirthHour(12);
          setGender('男');
        }
      }
    } catch (err) {
      console.error('Error loading chart:', err);
      setError('加载失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setError('请输入命盘名称');
      return;
    }
    if (!birthDate) {
      setError('请选择出生日期');
      return;
    }

    setSaving(true);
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
        const { error: updateError } = await getSupabaseClient()
          .from('user_charts')
          .update({
            name: name.trim(),
            birth_date: birthDate,
            birth_hour: birthHour,
            gender,
            year_pillar: baziData.yearPillar,
            month_pillar: baziData.monthPillar,
            day_pillar: baziData.dayPillar,
            hour_pillar: baziData.hourPillar,
          })
          .eq('id', chartId);

        if (updateError) throw updateError;
      }

      router.push(`/profile/chart/${chartId}`);
    } catch (err) {
      console.error('Error saving:', err);
      setError('保存失败，请重试');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('确定要删除这个命盘吗？')) return;

    try {
      if (isSupabaseConfigured) {
        await getSupabaseClient()
          .from('user_charts')
          .delete()
          .eq('id', chartId);
      }
      router.push('/profile');
    } catch (err) {
      console.error('Error deleting:', err);
      setError('删除失败');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center single-container">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm" style={{ color: '#7a6f5d' }}>加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen single-container pb-8">
      {/* 顶部背景 - 紧凑设计 */}
      <div className="relative">
        <div className="h-20 bg-gradient-to-b from-rose-100/50 to-transparent" />
      </div>

      {/* 主内容 - 单卡片 */}
      <div className="relative -mt-12">
        <div className="single-card">
          {/* 标题栏 */}
          <div className="single-section">
            <div className="flex items-center justify-between">
              <Link href={`/profile/chart/${chartId}`} className="p-2 -ml-2 rounded-xl hover:bg-gray-100/50 transition-colors">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="#5a4a3a">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
              <h1 className="text-base font-medium" style={{ color: '#3d3429' }}>编辑命盘</h1>
              <button onClick={handleDelete} className="p-2 -mr-2 rounded-xl hover:bg-gray-100/50 transition-colors">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="#dc2626">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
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
              placeholder="如：我的命盘、老公的命盘"
              className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none"
              style={{ 
                background: 'rgba(184, 134, 11, 0.04)',
                border: '1px solid rgba(184, 134, 11, 0.12)',
                color: '#3d3429'
              }}
            />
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
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="single-divider" />

          {/* 保存按钮 */}
          <div className="single-section">
            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full py-3.5 rounded-xl text-white font-medium transition-all disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #9f1239, #be123c)' }}
            >
              {saving ? '保存中...' : '保存修改'}
            </button>
            <p className="text-xs text-center mt-3" style={{ color: '#a89f8a' }}>
              修改出生信息将重新计算八字
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
