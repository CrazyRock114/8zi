'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    if (isSupabaseConfigured) {
      const { data } = await getSupabaseClient().auth.getUser();
      if (data.user) {
        router.push('/profile');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      if (mode === 'register') {
        if (!name.trim()) {
          throw new Error('请输入昵称');
        }
        if (password.length < 6) {
          throw new Error('密码至少6位');
        }

        if (isSupabaseConfigured) {
          const { error: signUpError } = await getSupabaseClient().auth.signUp({
            email,
            password,
            options: {
              data: { name: name.trim() }
            }
          });
          if (signUpError) throw signUpError;
          
          // 创建用户资料
          const { data: userData } = await getSupabaseClient().auth.getUser();
          if (userData.user) {
            await getSupabaseClient()
              .from('user_profiles')
              .upsert({
                id: userData.user.id,
                email,
                name: name.trim(),
                member_level: 'free',
                points: 100,
              });
          }
          setMessage('注册成功！请查收验证邮件');
        } else {
          setMessage('演示模式：注册成功');
          setTimeout(() => router.push('/profile'), 1500);
        }
      } else {
        if (isSupabaseConfigured) {
          const { error: signInError } = await getSupabaseClient().auth.signInWithPassword({
            email,
            password,
          });
          if (signInError) throw signInError;
          router.push('/profile');
        } else {
          setMessage('演示模式：登录成功');
          setTimeout(() => router.push('/profile'), 1500);
        }
      }
    } catch (err: any) {
      setError(err.message || '操作失败');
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

      {/* 返回按钮 */}
      <div className="px-4 -mt-10 mb-4">
        <Link href="/" className="p-2 rounded-xl inline-block" style={{ background: 'rgba(255,255,255,0.8)' }}>
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="#5a4a3a">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
      </div>

      {/* 标题 */}
      <div className="min-section">
        <div className="text-center mb-6">
          <div className="text-3xl mb-2">🏔️</div>
          <h1 className="text-lg font-medium mb-1" style={{ color: '#3d3429' }}>
            {mode === 'login' ? '欢迎回来' : '创建账号'}
          </h1>
          <p className="text-sm" style={{ color: '#7a6f5d' }}>
            {mode === 'login' ? '登录以继续探索命运' : '开启你的命理之旅'}
          </p>
        </div>

        {/* 切换标签 */}
        <div className="flex gap-2 p-1 rounded-xl mb-6" style={{ background: 'rgba(184, 134, 11, 0.06)' }}>
          <button
            onClick={() => { setMode('login'); setError(''); setMessage(''); }}
            className="flex-1 py-2 rounded-lg text-sm font-medium transition-all"
            style={{
              background: mode === 'login' ? 'white' : 'transparent',
              color: mode === 'login' ? '#9f1239' : '#7a6f5d',
              boxShadow: mode === 'login' ? '0 1px 3px rgba(0,0,0,0.05)' : 'none',
            }}
          >
            登录
          </button>
          <button
            onClick={() => { setMode('register'); setError(''); setMessage(''); }}
            className="flex-1 py-2 rounded-lg text-sm font-medium transition-all"
            style={{
              background: mode === 'register' ? 'white' : 'transparent',
              color: mode === 'register' ? '#9f1239' : '#7a6f5d',
              boxShadow: mode === 'register' ? '0 1px 3px rgba(0,0,0,0.05)' : 'none',
            }}
          >
            注册
          </button>
        </div>

        {/* 提示信息 */}
        {(error || message) && (
          <div className="mb-4 p-3 rounded-xl text-sm" 
            style={{ 
              background: error ? 'rgba(220, 38, 38, 0.08)' : 'rgba(34, 197, 94, 0.08)',
              color: error ? '#dc2626' : '#16a34a'
            }}>
            {error || message}
          </div>
        )}

        {/* 表单 */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="text-xs mb-1.5 block" style={{ color: '#7a6f5d' }}>昵称</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="你的昵称"
                className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none"
                style={{ 
                  background: 'rgba(184, 134, 11, 0.04)',
                  border: '1px solid rgba(184, 134, 11, 0.08)',
                  color: '#3d3429'
                }}
              />
            </div>
          )}

          <div>
            <label className="text-xs mb-1.5 block" style={{ color: '#7a6f5d' }}>邮箱</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none"
              style={{ 
                background: 'rgba(184, 134, 11, 0.04)',
                border: '1px solid rgba(184, 134, 11, 0.08)',
                color: '#3d3429'
              }}
            />
          </div>

          <div>
            <label className="text-xs mb-1.5 block" style={{ color: '#7a6f5d' }}>密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none"
              style={{ 
                background: 'rgba(184, 134, 11, 0.04)',
                border: '1px solid rgba(184, 134, 11, 0.08)',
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
            {loading ? '处理中...' : (mode === 'login' ? '登录' : '注册')}
          </button>
        </form>

        {/* 演示模式提示 */}
        {!isSupabaseConfigured && (
          <div className="mt-4 p-3 rounded-xl text-xs" style={{ background: 'rgba(184, 134, 11, 0.06)', color: '#7a6f5d' }}>
            演示模式：输入任意内容即可体验
          </div>
        )}
      </div>

      {/* 底部链接 */}
      <div className="px-4 text-center">
        <Link href="/" className="text-sm" style={{ color: '#7a6f5d' }}>
          先看看再说 →
        </Link>
      </div>
    </div>
  );
}
