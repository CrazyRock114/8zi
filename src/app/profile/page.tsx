'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getSupabaseClient, isSupabaseConfigured, mockUser, mockCharts, mockConsults } from '@/lib/supabase';

interface UserProfile {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  member_level: string;
  points: number;
  member_expire_at: string | null;
}

interface UserChart {
  id: number;
  name: string;
  year_pillar: string;
  month_pillar: string;
  day_pillar: string;
  hour_pillar: string;
  birth_date: string;
  is_default: boolean;
  created_at: string;
}

interface ConsultRecord {
  id: number;
  master_name: string;
  user_message: string;
  created_at: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [charts, setCharts] = useState<UserChart[]>([]);
  const [recentConsults, setRecentConsults] = useState<ConsultRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'charts' | 'history'>('overview');

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      // 如果 Supabase 未配置，使用演示模式
      if (!isSupabaseConfigured) {
        setUser(mockUser);
        setCharts(mockCharts);
        setRecentConsults(mockConsults);
        setLoading(false);
        return;
      }

      const { data: { user: authUser } } = await getSupabaseClient().auth.getUser();
      
      if (authUser) {
        // 获取用户 profile
        const { data: profile } = await getSupabaseClient()
          .from('user_profiles')
          .select('*')
          .eq('id', authUser.id)
          .single();
        
        if (profile) {
          setUser(profile);
          
          // 获取用户命盘
          const { data: chartsData } = await getSupabaseClient()
            .from('user_charts')
            .select('id, name, year_pillar, month_pillar, day_pillar, hour_pillar, birth_date, is_default, created_at')
            .eq('user_id', authUser.id)
            .order('created_at', { ascending: false })
            .limit(5);
          
          if (chartsData) setCharts(chartsData);
          
          // 获取最近咨询
          const { data: consultsData } = await getSupabaseClient()
            .from('consult_records')
            .select('id, master_name, user_message, created_at')
            .eq('user_id', authUser.id)
            .order('created_at', { ascending: false })
            .limit(5);
          
          if (consultsData) setRecentConsults(consultsData);
        }
      }
    } catch (err) {
      console.error('Error checking user:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    // 演示模式下直接返回首页
    if (!isSupabaseConfigured) {
      setUser(null);
      setCharts([]);
      setRecentConsults([]);
      router.push('/');
      return;
    }
    await getSupabaseClient().auth.signOut();
    router.push('/');
    router.refresh();
  };

  const getMemberBadge = (level: string) => {
    const badges: Record<string, { label: string; color: string; bg: string }> = {
      'free': { label: '免费用户', color: '#6b7280', bg: 'rgba(107, 114, 128, 0.1)' },
      'silver': { label: '银卡会员', color: '#6b7280', bg: 'rgba(156, 163, 175, 0.15)' },
      'gold': { label: '金卡会员', color: '#b45309', bg: 'rgba(180, 83, 9, 0.1)' },
      'svip': { label: 'SVIP', color: '#7c3aed', bg: 'rgba(124, 58, 237, 0.1)' },
    };
    return badges[level] || badges['free'];
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm" style={{ color: '#7a6f5d' }}>加载中...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    // 未登录状态
    return (
      <div className="min-h-screen relative">
        <div className="absolute inset-0 bg-gradient-to-b from-rose-50/80 via-amber-50/50 to-white" />
        
        <header className="relative z-10 flex items-center px-5 py-4">
          <Link href="/" className="p-2 -ml-2 rounded-xl hover:bg-white/50">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="#5a4a3a">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="flex-1 text-center text-lg font-medium" style={{ color: '#3d3429' }}>我的</h1>
          <div className="w-10" />
        </header>

        <main className="relative z-10 px-5 py-8">
          <div className="text-center">
            <div 
              className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center text-4xl"
              style={{ background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)' }}
            >
              👤
            </div>
            <h2 className="text-xl mb-2" style={{ color: '#3d3429' }}>未登录</h2>
            <p className="text-sm mb-8" style={{ color: '#7a6f5d' }}>登录后查看您的命盘和咨询记录</p>
            
            <Link href="/auth" className="inline-block cinnabar-glow text-white px-8 py-3 rounded-xl font-medium">
              登录 / 注册
            </Link>

            <p className="text-xs mt-4" style={{ color: '#a89f8a' }}>
              注册即送50积分
            </p>
          </div>
        </main>
      </div>
    );
  }

  // 已登录状态
  const memberBadge = getMemberBadge(user.member_level);

  return (
    <div className="min-h-screen relative">
      <div className="absolute inset-0 bg-gradient-to-b from-rose-50/80 via-amber-50/50 to-white" />
      
      {/* 顶部背景 */}
      <div 
        className="absolute top-0 left-0 right-0 h-48 rounded-b-[2rem]"
        style={{ background: 'linear-gradient(180deg, rgba(251, 191, 147, 0.2) 0%, transparent 100%)' }}
      />

      <header className="relative z-10 flex items-center px-5 py-4">
        <Link href="/" className="p-2 -ml-2 rounded-xl hover:bg-white/50">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="#5a4a3a">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="flex-1 text-center text-lg font-medium" style={{ color: '#3d3429' }}>我的</h1>
        <button onClick={handleLogout} className="p-2 -mr-2 rounded-xl hover:bg-white/50">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="#7a6f5d">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </button>
      </header>

      <main className="relative z-10 px-5 pb-10">
        {/* 用户信息卡片 */}
        <div className="glass-card mb-5">
          <div className="flex items-center gap-4">
            <div 
              className="w-16 h-16 rounded-full flex items-center justify-center text-2xl flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)' }}
            >
              {user.name?.charAt(0) || user.email.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-medium text-base truncate" style={{ color: '#3d3429' }}>
                {user.name || '命遇用户'}
              </h2>
              <p className="text-xs truncate" style={{ color: '#7a6f5d' }}>{user.email}</p>
              <span 
                className="inline-block mt-1 px-3 py-0.5 rounded-full text-xs font-medium"
                style={{ background: memberBadge.bg, color: memberBadge.color }}
              >
                {memberBadge.label}
              </span>
            </div>
          </div>

          {/* 积分 */}
          <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(184, 134, 11, 0.1)' }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg">⚡</span>
                <span className="text-sm" style={{ color: '#7a6f5d' }}>积分余额</span>
              </div>
              <span className="text-xl font-medium" style={{ color: '#b45309' }}>{user.points}</span>
            </div>
          </div>
        </div>

        {/* Tab切换 */}
        <div className="flex gap-2 mb-5">
          {[
            { key: 'overview', label: '概览' },
            { key: 'charts', label: '命盘', count: charts.length },
            { key: 'history', label: '记录', count: recentConsults.length },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as 'overview' | 'charts' | 'history')}
              className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-all"
              style={{
                background: activeTab === tab.key ? 'rgba(155, 35, 53, 0.08)' : 'rgba(255,255,255,0.6)',
                color: activeTab === tab.key ? '#9f1239' : '#7a6f5d',
                border: activeTab === tab.key ? '1px solid rgba(155, 35, 53, 0.15)' : '1px solid transparent',
              }}
            >
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full text-xs" style={{ background: 'rgba(155, 35, 53, 0.1)' }}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* 概览内容 */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* 快捷入口 */}
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setActiveTab('charts')} className="glass-card p-4 text-center card-hover">
                <div className="text-2xl mb-2">📜</div>
                <div className="text-sm" style={{ color: '#3d3429' }}>我的命盘</div>
                <div className="text-xs" style={{ color: '#7a6f5d' }}>{charts.length}个</div>
              </button>
              <button onClick={() => setActiveTab('history')} className="glass-card p-4 text-center card-hover">
                <div className="text-2xl mb-2">💬</div>
                <div className="text-sm" style={{ color: '#3d3429' }}>咨询记录</div>
                <div className="text-xs" style={{ color: '#7a6f5d' }}>{recentConsults.length}条</div>
              </button>
            </div>

            {/* 最近命盘 */}
            {charts.length > 0 && (
              <div className="glass-card">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium" style={{ color: '#3d3429' }}>最近命盘</span>
                  <button onClick={() => setActiveTab('charts')} className="text-xs" style={{ color: '#9f1239' }}>查看全部</button>
                </div>
                {charts.slice(0, 3).map((chart) => (
                  <div key={chart.id} className="py-2" style={{ borderBottom: '1px solid rgba(184, 134, 11, 0.08)' }}>
                    <div className="text-sm" style={{ color: '#3d3429' }}>{chart.name}</div>
                    <div className="text-xs mt-0.5" style={{ color: '#7a6f5d' }}>
                      {chart.year_pillar} · {chart.month_pillar} · {chart.day_pillar} · {chart.hour_pillar}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 最近咨询 */}
            {recentConsults.length > 0 && (
              <div className="glass-card">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium" style={{ color: '#3d3429' }}>最近咨询</span>
                  <button onClick={() => setActiveTab('history')} className="text-xs" style={{ color: '#9f1239' }}>查看全部</button>
                </div>
                {recentConsults.slice(0, 3).map((record) => (
                  <div key={record.id} className="py-2" style={{ borderBottom: '1px solid rgba(184, 134, 11, 0.08)' }}>
                    <div className="flex items-center gap-2">
                      <span className="text-sm" style={{ color: '#3d3429' }}>{record.master_name}</span>
                      <span className="text-xs" style={{ color: '#a89f8a' }}>{formatDate(record.created_at)}</span>
                    </div>
                    <div className="text-xs mt-0.5 truncate" style={{ color: '#7a6f5d' }}>
                      {record.user_message}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 空状态引导 */}
            {charts.length === 0 && recentConsults.length === 0 && (
              <div className="glass-card text-center py-8">
                <div className="text-4xl mb-3">🌟</div>
                <h3 className="text-base mb-2" style={{ color: '#3d3429' }}>开始你的命理之旅</h3>
                <p className="text-sm mb-4" style={{ color: '#7a6f5d' }}>录入生辰，开启命运探索</p>
                <Link href="/" className="inline-block cinnabar-glow text-white px-6 py-2.5 rounded-xl text-sm">
                  立即测算
                </Link>
              </div>
            )}
          </div>
        )}

        {/* 命盘列表 */}
        {activeTab === 'charts' && (
          <div className="space-y-3">
            {/* 添加新命盘按钮 */}
            <Link 
              href="/profile/new"
              className="glass-card p-4 flex items-center justify-center gap-2 card-hover border-dashed"
              style={{ border: '1px dashed rgba(184, 134, 11, 0.3)' }}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="#b8860b">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span className="text-sm" style={{ color: '#b8860b' }}>添加命盘</span>
            </Link>

            {charts.length > 0 ? (
              charts.map((chart) => (
                <div key={chart.id} className="glass-card">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium" style={{ color: '#3d3429' }}>{chart.name}</span>
                        {chart.is_default && (
                          <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(155, 35, 53, 0.08)', color: '#9f1239' }}>
                            默认
                          </span>
                        )}
                      </div>
                      <div className="text-xs mt-1" style={{ color: '#7a6f5d' }}>
                        {chart.year_pillar} · {chart.month_pillar} · {chart.day_pillar} · {chart.hour_pillar}
                      </div>
                      <div className="text-xs mt-0.5" style={{ color: '#a89f8a' }}>{chart.birth_date}</div>
                    </div>
                    <div className="flex gap-2">
                      <Link 
                        href={`/profile/edit/${chart.id}`}
                        className="p-2 rounded-lg"
                        style={{ background: 'rgba(184, 134, 11, 0.08)', color: '#b8860b' }}
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </Link>
                      <Link 
                        href={`/profile/chart/${chart.id}`}
                        className="px-4 py-2 rounded-xl text-sm"
                        style={{ background: 'rgba(155, 35, 53, 0.08)', color: '#9f1239' }}
                      >
                        查看
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="glass-card text-center py-6">
                <div className="text-4xl mb-3">📜</div>
                <p className="text-sm mb-2" style={{ color: '#7a6f5d' }}>暂无命盘记录</p>
                <p className="text-xs" style={{ color: '#a89f8a' }}>添加亲友命盘，探索更多命运</p>
              </div>
            )}
          </div>
        )}

        {/* 咨询记录 */}
        {activeTab === 'history' && (
          <div className="space-y-3">
            {recentConsults.length > 0 ? (
              recentConsults.map((record) => (
                <div key={record.id} className="glass-card">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium" style={{ color: '#3d3429' }}>{record.master_name}</span>
                    <span className="text-xs" style={{ color: '#a89f8a' }}>{formatDate(record.created_at)}</span>
                  </div>
                  <p className="text-sm" style={{ color: '#7a6f5d' }}>{record.user_message}</p>
                </div>
              ))
            ) : (
              <div className="glass-card text-center py-8">
                <div className="text-4xl mb-3">💬</div>
                <p className="text-sm" style={{ color: '#7a6f5d' }}>暂无咨询记录</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
