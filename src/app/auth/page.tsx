'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';

export default function AuthPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    // 如果 Supabase 未配置，显示提示
    if (!isSupabaseConfigured) {
      setLoading(false);
      setError('登录功能正在配置中，请稍后再试');
      return;
    }

    try {
      if (isLogin) {
        // 登录
        const { data, error } = await getSupabaseClient().auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
        
        // 登录成功，跳转
        router.push('/profile');
        router.refresh();
      } else {
        // 注册
        const { data, error } = await getSupabaseClient().auth.signUp({
          email,
          password,
          options: {
            data: {
              name: name,
            }
          }
        });

        if (error) throw error;

        if (data.user) {
          // 创建用户 profile
          const { error: profileError } = await getSupabaseClient()
            .from('user_profiles')
            .insert({
              id: data.user.id,
              email: email,
              name: name || email.split('@')[0],
              member_level: 'free',
              points: 50, // 新用户赠送50积分
            });

          if (profileError) console.error('Profile creation error:', profileError);
          
          setSuccess('注册成功！请查收验证邮件后登录。');
          setIsLogin(true);
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : '操作失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative">
      {/* 背景 */}
      <div className="absolute inset-0 bg-gradient-to-b from-rose-50/80 via-amber-50/50 to-white" />
      
      {/* 光晕 */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[400px] rounded-full opacity-30 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(253, 186, 116, 0.5) 0%, rgba(253, 186, 116, 0) 70%)' }} />

      {/* 返回按钮 */}
      <header className="relative z-10 flex items-center px-5 py-4">
        <Link href="/" className="p-2 -ml-2 rounded-xl hover:bg-white/50 transition-colors">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="#5a4a3a">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
      </header>

      {/* 内容 */}
      <main className="relative z-10 px-5 py-8">
        <div className="max-w-sm mx-auto">
          {/* Logo */}
          <div className="text-center mb-8">
            <img 
              src="/logo-main.jpeg" 
              alt="命遇" 
              className="w-16 h-16 rounded-full object-cover mx-auto mb-4"
              style={{ boxShadow: '0 0 30px rgba(251, 191, 147, 0.4)' }}
            />
            <h1 className="text-2xl font-light" style={{ 
              color: '#9f1239',
              fontFamily: '"Noto Serif SC", serif',
              letterSpacing: '0.2em'
            }}>
              {isLogin ? '欢迎回来' : '创建账号'}
            </h1>
            <p className="text-sm mt-2" style={{ color: '#7a6f5d' }}>
              {isLogin ? '登录后开启命理之旅' : '注册即享50积分福利'}
            </p>
          </div>

          {/* 表单 */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="glass-card">
                <label className="text-xs mb-1.5 block" style={{ color: '#7a6f5d' }}>昵称（选填）</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="给自己起个名字"
                  className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none"
                  style={{ 
                    background: 'rgba(184, 134, 11, 0.05)',
                    border: '1px solid rgba(184, 134, 11, 0.15)',
                    color: '#3d3429'
                  }}
                />
              </div>
            )}

            <div className="glass-card">
              <label className="text-xs mb-1.5 block" style={{ color: '#7a6f5d' }}>邮箱</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="请输入邮箱"
                required
                className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none"
                style={{ 
                  background: 'rgba(184, 134, 11, 0.05)',
                  border: '1px solid rgba(184, 134, 11, 0.15)',
                  color: '#3d3429'
                }}
              />
            </div>

            <div className="glass-card">
              <label className="text-xs mb-1.5 block" style={{ color: '#7a6f5d' }}>密码</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="请输入密码"
                required
                minLength={6}
                className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none"
                style={{ 
                  background: 'rgba(184, 134, 11, 0.05)',
                  border: '1px solid rgba(184, 134, 11, 0.15)',
                  color: '#3d3429'
                }}
              />
            </div>

            {error && (
              <div className="px-4 py-3 rounded-xl text-sm text-center" style={{ background: 'rgba(220, 38, 38, 0.1)', color: '#dc2626' }}>
                {error}
              </div>
            )}

            {success && (
              <div className="px-4 py-3 rounded-xl text-sm text-center" style={{ background: 'rgba(34, 197, 94, 0.1)', color: '#16a34a' }}>
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-medium text-sm transition-all cinnabar-glow text-white disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  处理中...
                </span>
              ) : (
                isLogin ? '登录' : '注册'
              )}
            </button>
          </form>

          {/* 切换登录/注册 */}
          <div className="mt-6 text-center">
            <button
              onClick={() => { setIsLogin(!isLogin); setError(''); setSuccess(''); }}
              className="text-sm"
              style={{ color: '#9f1239' }}
            >
              {isLogin ? '还没有账号？立即注册' : '已有账号？立即登录'}
            </button>
          </div>

          {/* 跳过登录 */}
          <div className="mt-4 text-center">
            <Link href="/profile" className="text-xs" style={{ color: '#a89f8a' }}>
              稍后再说，先看看
            </Link>
          </div>
        </div>
      </main>

      <style jsx>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@300;400;500&display=swap');
      `}</style>
    </div>
  );
}
