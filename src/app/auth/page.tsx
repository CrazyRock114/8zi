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

    if (!isSupabaseConfigured) {
      setLoading(false);
      setError('登录功能正在配置中，请稍后再试');
      return;
    }

    try {
      if (isLogin) {
        const { data, error: signInError } = await getSupabaseClient().auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) throw signInError;
        
        router.push('/profile');
        router.refresh();
      } else {
        const { data, error: signUpError } = await getSupabaseClient().auth.signUp({
          email,
          password,
          options: {
            data: {
              name: name,
            }
          }
        });

        if (signUpError) throw signUpError;

        if (data.user) {
          const { error: profileError } = await getSupabaseClient()
            .from('user_profiles')
            .insert({
              id: data.user.id,
              email: email,
              name: name || email.split('@')[0],
              member_level: 'free',
              points: 50,
            });

          if (profileError) console.error('Profile creation error:', profileError);

          setSuccess('注册成功！请查收验证邮件。');
          setTimeout(() => {
            router.push('/profile');
            router.refresh();
          }, 1500);
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : '操作失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen single-container pb-8">
      {/* 顶部背景 - 紧凑设计 */}
      <div className="relative">
        <div className="h-32 bg-gradient-to-b from-rose-100/50 to-transparent" />
        <div className="absolute top-6 left-0 right-0 flex justify-center">
          <div className="text-center">
            <div className="text-4xl mb-2">🌟</div>
            <h1 className="text-lg font-medium" style={{ color: '#3d3429' }}>命遇</h1>
          </div>
        </div>
      </div>

      {/* 主内容 - 单卡片 */}
      <div className="relative -mt-16">
        <div className="single-card">
          {/* Tab 切换 */}
          <div className="single-section">
            <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'rgba(184, 134, 11, 0.06)' }}>
              <button
                onClick={() => { setIsLogin(true); setError(''); setSuccess(''); }}
                className="flex-1 py-2.5 rounded-lg text-sm font-medium transition-all"
                style={{
                  background: isLogin ? 'rgba(255, 255, 255, 0.9)' : 'transparent',
                  color: isLogin ? '#9f1239' : '#7a6f5d',
                  boxShadow: isLogin ? '0 2px 8px rgba(0, 0, 0, 0.06)' : 'none',
                }}
              >
                登录
              </button>
              <button
                onClick={() => { setIsLogin(false); setError(''); setSuccess(''); }}
                className="flex-1 py-2.5 rounded-lg text-sm font-medium transition-all"
                style={{
                  background: !isLogin ? 'rgba(255, 255, 255, 0.9)' : 'transparent',
                  color: !isLogin ? '#9f1239' : '#7a6f5d',
                  boxShadow: !isLogin ? '0 2px 8px rgba(0, 0, 0, 0.06)' : 'none',
                }}
              >
                注册
              </button>
            </div>
          </div>

          <div className="single-divider" />

          {/* 表单 */}
          <div className="single-section">
            {error && (
              <div className="mb-4 p-3 rounded-xl text-sm" style={{ background: 'rgba(220, 38, 38, 0.08)', color: '#dc2626' }}>
                {error}
              </div>
            )}

            {success && (
              <div className="mb-4 p-3 rounded-xl text-sm" style={{ background: 'rgba(34, 197, 94, 0.08)', color: '#22c55e' }}>
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div>
                  <label className="text-xs mb-2 block" style={{ color: '#7a6f5d' }}>昵称</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="请输入昵称"
                    className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none"
                    style={{ 
                      background: 'rgba(184, 134, 11, 0.04)',
                      border: '1px solid rgba(184, 134, 11, 0.12)',
                      color: '#3d3429'
                    }}
                  />
                </div>
              )}

              <div>
                <label className="text-xs mb-2 block" style={{ color: '#7a6f5d' }}>邮箱</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="请输入邮箱"
                  required
                  className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none"
                  style={{ 
                    background: 'rgba(184, 134, 11, 0.04)',
                    border: '1px solid rgba(184, 134, 11, 0.12)',
                    color: '#3d3429'
                  }}
                />
              </div>

              <div>
                <label className="text-xs mb-2 block" style={{ color: '#7a6f5d' }}>密码</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  required
                  minLength={6}
                  className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none"
                  style={{ 
                    background: 'rgba(184, 134, 11, 0.04)',
                    border: '1px solid rgba(184, 134, 11, 0.12)',
                    color: '#3d3429'
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl text-white font-medium transition-all disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #9f1239, #be123c)' }}
              >
                {loading ? '处理中...' : (isLogin ? '登录' : '注册')}
              </button>
            </form>

            <p className="text-xs text-center mt-4" style={{ color: '#a89f8a' }}>
              {isLogin ? '还没有账号？' : '已有账号？'}
              <button
                onClick={() => { setIsLogin(!isLogin); setError(''); setSuccess(''); }}
                className="ml-1"
                style={{ color: '#9f1239' }}
              >
                {isLogin ? '立即注册' : '立即登录'}
              </button>
            </p>
          </div>
        </div>
      </div>

      {/* 返回首页 */}
      <div className="relative px-4 mt-6 text-center">
        <Link href="/" className="text-sm" style={{ color: '#7a6f5d' }}>
          返回首页
        </Link>
      </div>
    </div>
  );
}
