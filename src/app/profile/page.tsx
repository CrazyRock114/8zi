'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getSupabaseClient, isSupabaseConfigured, mockUser, mockCharts, mockConsults } from '@/lib/supabase';

interface UserProfile {
  id: string;
  email: string;
  name: string;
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
}

interface ConsultRecord {
  id: number;
  master_id: string;
  user_message: string;
  assistant_message: string;
  created_at: string;
}

const memberLevels: Record<string, { label: string; color: string; bg: string }> = {
  free: { label: '免费用户', color: '#7a6f5d', bg: 'rgba(122, 111, 93, 0.1)' },
  silver: { label: '银卡会员', color: '#718096', bg: 'rgba(113, 128, 150, 0.1)' },
  gold: { label: '金卡会员', color: '#b8860b', bg: 'rgba(184, 134, 11, 0.1)' },
  svip: { label: 'SVIP', color: '#9f1239', bg: 'rgba(155, 35, 53, 0.1)' },
};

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
    if (!isSupabaseConfigured) {
      setUser(mockUser as UserProfile);
      setCharts(mockCharts as UserChart[]);
      setRecentConsults(mockConsults as ConsultRecord[]);
      setLoading(false);
      return;
    }

    try {
      const { data: { user: authUser } } = await getSupabaseClient().auth.getUser();
      
      if (!authUser) {
        setLoading(false);
        return;
      }

      const { data: profile } = await getSupabaseClient()
        .from('user_profiles')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (profile) {
        setUser(profile);
      }

      const { data: chartsData } = await getSupabaseClient()
        .from('user_charts')
        .select('*')
        .eq('user_id', authUser.id)
        .order('created_at', { ascending: false });

      if (chartsData) {
        setCharts(chartsData);
      }

      const { data: consultsData } = await getSupabaseClient()
        .from('consult_records')
        .select('*')
        .eq('user_id', authUser.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (consultsData) {
        setRecentConsults(consultsData);
      }
    } catch (err) {
      console.error('Error fetching user data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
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

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center single-container">
        <div className="single-card p-6 text-center">
          <div className="text-5xl mb-4">🔮</div>
          <h2 className="text-lg font-medium mb-2" style={{ color: '#3d3429' }}>登录后查看您的命盘</h2>
          <p className="text-sm mb-4" style={{ color: '#7a6f5d' }}>探索命运，开启专属解读</p>
          <Link 
            href="/auth"
            className="inline-block px-6 py-2.5 rounded-xl text-white text-sm font-medium"
            style={{ background: 'linear-gradient(135deg, #9f1239, #be123c)' }}
          >
            立即登录
          </Link>
        </div>
      </div>
    );
  }

  const levelInfo = memberLevels[user.member_level] || memberLevels.free;

  return (
    <div className="min-h-screen single-container pb-20">
      {/* 顶部背景 - 紧凑设计 */}
      <div className="relative">
        <div className="h-24 bg-gradient-to-b from-rose-100/50 to-transparent" />
        <div className="absolute top-0 left-0 right-0 h-16 opacity-30"
          style={{ background: 'radial-gradient(ellipse at center top, rgba(253, 186, 116, 0.4) 0%, transparent 70%)' }} />
      </div>

      {/* 主内容 - 单卡片 */}
      <div className="relative -mt-16">
        <div className="single-card">
          {/* 用户信息区 */}
          <div className="single-section">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-100 to-rose-100 flex items-center justify-center text-2xl">
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                ) : (
                  '🌟'
                )}
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-medium" style={{ color: '#3d3429' }}>{user.name}</h2>
                <span 
                  className="inline-block mt-1 text-xs px-2.5 py-1 rounded-full"
                  style={{ background: levelInfo.bg, color: levelInfo.color }}
                >
                  {levelInfo.label}
                </span>
              </div>
              <button 
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg text-xs"
                style={{ background: 'rgba(122, 111, 93, 0.08)', color: '#7a6f5d' }}
              >
                退出
              </button>
            </div>

            {/* 积分 */}
            <div className="flex items-center gap-2 mt-4">
              <span className="text-2xl">✨</span>
              <span className="text-sm" style={{ color: '#7a6f5d' }}>可用积分</span>
              <span className="text-lg font-medium" style={{ color: '#b8860b' }}>{user.points}</span>
            </div>
          </div>

          <div className="single-divider" />

          {/* Tab 切换 */}
          <div className="single-section">
            <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'rgba(184, 134, 11, 0.06)' }}>
              {[
                { key: 'overview', label: '概览' },
                { key: 'charts', label: '命盘', count: charts.length },
                { key: 'history', label: '记录', count: recentConsults.length },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as typeof activeTab)}
                  className="flex-1 py-2.5 rounded-lg text-sm font-medium transition-all"
                  style={{
                    background: activeTab === tab.key ? 'rgba(255, 255, 255, 0.9)' : 'transparent',
                    color: activeTab === tab.key ? '#9f1239' : '#7a6f5d',
                    boxShadow: activeTab === tab.key ? '0 2px 8px rgba(0, 0, 0, 0.06)' : 'none',
                  }}
                >
                  {tab.label}
                  {tab.count !== undefined && tab.count > 0 && (
                    <span className="ml-1 text-xs opacity-60">({tab.count})</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="single-divider" />

          {/* Tab 内容 */}
          {activeTab === 'overview' && (
            <>
              {/* 快捷入口 */}
              <div className="single-section">
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => setActiveTab('charts')} className="p-4 rounded-xl text-center transition-all hover:bg-gray-50/50" style={{ background: 'rgba(184, 134, 11, 0.04)' }}>
                    <div className="text-2xl mb-2">📜</div>
                    <div className="text-sm font-medium" style={{ color: '#3d3429' }}>我的命盘</div>
                    <div className="text-xs mt-0.5" style={{ color: '#7a6f5d' }}>{charts.length}个</div>
                  </button>
                  <button onClick={() => setActiveTab('history')} className="p-4 rounded-xl text-center transition-all hover:bg-gray-50/50" style={{ background: 'rgba(184, 134, 11, 0.04)' }}>
                    <div className="text-2xl mb-2">💬</div>
                    <div className="text-sm font-medium" style={{ color: '#3d3429' }}>咨询记录</div>
                    <div className="text-xs mt-0.5" style={{ color: '#7a6f5d' }}>{recentConsults.length}条</div>
                  </button>
                </div>
              </div>

              {charts.length > 0 && (
                <>
                  <div className="single-divider" />
                  {/* 最近命盘 */}
                  <div className="single-section">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-medium" style={{ color: '#3d3429' }}>最近命盘</h3>
                      <button onClick={() => setActiveTab('charts')} className="text-xs" style={{ color: '#9f1239' }}>查看全部</button>
                    </div>
                    <Link href={`/profile/chart/${charts[0].id}`} className="block p-3 rounded-xl transition-all hover:bg-gray-50/50" style={{ background: 'rgba(155, 35, 53, 0.03)' }}>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium" style={{ color: '#3d3429' }}>{charts[0].name}</div>
                          <div className="text-xs mt-0.5" style={{ color: '#7a6f5d' }}>
                            {charts[0].year_pillar} · {charts[0].month_pillar} · {charts[0].day_pillar} · {charts[0].hour_pillar}
                          </div>
                        </div>
                        <span className="text-sm" style={{ color: '#9f1239' }}>查看 →</span>
                      </div>
                    </Link>
                  </div>
                </>
              )}

              {recentConsults.length > 0 && (
                <>
                  <div className="single-divider" />
                  {/* 最近咨询 */}
                  <div className="single-section">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-medium" style={{ color: '#3d3429' }}>最近咨询</h3>
                      <button onClick={() => setActiveTab('history')} className="text-xs" style={{ color: '#9f1239' }}>查看全部</button>
                    </div>
                    <div className="p-3 rounded-xl" style={{ background: 'rgba(184, 134, 11, 0.03)' }}>
                      <div className="text-sm font-medium" style={{ color: '#3d3429' }}>{recentConsults[0].user_message.slice(0, 30)}...</div>
                      <div className="text-xs mt-1" style={{ color: '#a89f8a' }}>
                        {new Date(recentConsults[0].created_at).toLocaleDateString('zh-CN')}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* 命盘列表 */}
          {activeTab === 'charts' && (
            <div className="single-section">
              <Link 
                href="/profile/new"
                className="flex items-center justify-center gap-2 p-4 rounded-xl mb-4 border-dashed transition-all hover:bg-gray-50/50"
                style={{ border: '1px dashed rgba(184, 134, 11, 0.3)', background: 'rgba(184, 134, 11, 0.02)' }}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="#b8860b">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span className="text-sm font-medium" style={{ color: '#b8860b' }}>添加命盘</span>
              </Link>

              {charts.length > 0 ? (
                <div className="space-y-3">
                  {charts.map((chart) => (
                    <div key={chart.id} className="p-4 rounded-xl" style={{ background: 'rgba(155, 35, 53, 0.03)' }}>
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
                            className="p-2.5 rounded-xl"
                            style={{ background: 'rgba(184, 134, 11, 0.08)', color: '#b8860b' }}
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </Link>
                          <Link 
                            href={`/profile/chart/${chart.id}`}
                            className="px-4 py-2 rounded-xl text-sm font-medium"
                            style={{ background: 'rgba(155, 35, 53, 0.08)', color: '#9f1239' }}
                          >
                            查看
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-4xl mb-3">📜</div>
                  <p className="text-sm mb-2" style={{ color: '#7a6f5d' }}>暂无命盘记录</p>
                  <p className="text-xs" style={{ color: '#a89f8a' }}>添加亲友命盘，探索更多命运</p>
                </div>
              )}
            </div>
          )}

          {/* 咨询记录 */}
          {activeTab === 'history' && (
            <div className="single-section">
              {recentConsults.length > 0 ? (
                <div className="space-y-3">
                  {recentConsults.map((record) => (
                    <Link 
                      key={record.id} 
                      href={`/ai?recordId=${record.id}`}
                      className="block p-4 rounded-xl transition-all hover:bg-gray-50/50"
                      style={{ background: 'rgba(184, 134, 11, 0.03)' }}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-100 to-rose-100 flex items-center justify-center text-lg">
                          {record.master_id === 'ziping' ? '👤' : record.master_id === 'lingxi' ? '🧙' : '🔮'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium" style={{ color: '#3d3429' }}>
                            {record.user_message.slice(0, 25)}{record.user_message.length > 25 ? '...' : ''}
                          </div>
                          <div className="text-xs mt-1" style={{ color: '#7a6f5d' }}>
                            {record.assistant_message.slice(0, 40)}...
                          </div>
                          <div className="text-xs mt-1.5" style={{ color: '#a89f8a' }}>
                            {new Date(record.created_at).toLocaleDateString('zh-CN')}
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-4xl mb-3">💬</div>
                  <p className="text-sm mb-2" style={{ color: '#7a6f5d' }}>暂无咨询记录</p>
                  <p className="text-xs" style={{ color: '#a89f8a' }}>开始与命理师对话，记录你的探索之旅</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 底部导航 */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t" style={{ borderColor: 'rgba(184, 134, 11, 0.08)' }}>
        <div className="max-w-lg mx-auto flex justify-around py-2">
          {[
            { href: '/', icon: '🏠', label: '首页' },
            { href: '/academy', icon: '📚', label: '百科' },
            { href: '/ai', icon: '🔮', label: '命理师' },
            { href: '/profile', icon: '👤', label: '我的', active: true },
          ].map((item) => (
            <Link 
              key={item.href}
              href={item.href}
              className="flex flex-col items-center py-2 px-4"
              style={{ color: item.active ? '#9f1239' : '#7a6f5d' }}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="text-xs mt-1">{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
