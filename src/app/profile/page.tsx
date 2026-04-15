'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function ProfilePage() {
  const [user] = useState({
    name: '命理探索者',
    level: '银卡会员',
    points: 280,
    memberSince: '2024.01.15'
  });

  const savedCharts = [
    { id: '1', date: '2024.01.20', pillars: '乙卯 · 丁巳 · 戊辰 · 壬子' },
    { id: '2', date: '2024.02.05', pillars: '甲寅 · 丙午 · 己亥 · 辛酉' }
  ];

  const records = [
    { id: '1', date: '01-20', master: '子平居士', question: '我的事业运势如何？', status: '已解答' },
    { id: '2', date: '02-01', master: '玉兮仙子', question: '近期姻缘走势', status: '已解答' },
    { id: '3', date: '02-05', master: '灵犀真人', question: '本月财运分析', status: '进行中' }
  ];

  return (
    <div 
      className="min-h-screen pb-20"
      style={{ background: 'linear-gradient(180deg, #faf6f0 0%, #f5ede3 100%)' }}
    >
      {/* 顶部导航 */}
      <header 
        className="sticky top-0 z-50 px-6 py-4"
        style={{ 
          background: 'rgba(250, 246, 240, 0.95)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(184, 134, 11, 0.1)'
        }}
      >
        <div className="flex items-center gap-2">
          <Link href="/" className="p-2 rounded-full hover:bg-black/5">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="#5a4a3a">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="flex-1 text-center text-lg font-medium" style={{ color: '#3d3429' }}>
            我的
          </h1>
          <button className="p-2 rounded-full hover:bg-black/5">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="#5a4a3a">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </header>

      <main className="px-6 py-6 space-y-6">
        {/* 用户信息卡片 */}
        <div 
          className="rounded-2xl p-6"
          style={{
            background: 'linear-gradient(135deg, rgba(26, 22, 18, 0.95) 0%, rgba(42, 35, 32, 0.95) 100%)',
            color: '#f5ede3'
          }}
        >
          <div className="flex items-center gap-4 mb-4">
            <div 
              className="w-16 h-16 rounded-full flex items-center justify-center text-2xl"
              style={{ background: 'linear-gradient(135deg, #9b2335 0%, #c41e3a 100%)' }}
            >
              👤
            </div>
            <div>
              <h2 className="text-lg font-medium" style={{ color: '#d4a84b' }}>{user.name}</h2>
              <div className="flex items-center gap-2 mt-1">
                <span 
                  className="text-xs px-2 py-0.5 rounded-full"
                  style={{ background: 'rgba(155, 35, 53, 0.3)', color: '#f5ede3' }}
                >
                  {user.level}
                </span>
                <span className="text-xs opacity-60">since {user.memberSince}</span>
              </div>
            </div>
          </div>

          {/* 积分 */}
          <div 
            className="rounded-xl p-4 flex items-center justify-between"
            style={{ background: 'rgba(255, 255, 255, 0.05)' }}
          >
            <div className="flex items-center gap-2">
              <span className="text-xl">🪙</span>
              <span className="text-sm" style={{ color: '#d4a84b' }}>积分余额</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xl font-medium" style={{ color: '#d4a84b' }}>{user.points}</span>
              <Link 
                href="/"
                className="text-xs px-3 py-1 rounded-full"
                style={{ background: 'rgba(155, 35, 53, 0.3)', color: '#f5ede3' }}
              >
                充值
              </Link>
            </div>
          </div>
        </div>

        {/* 会员升级入口 */}
        <div 
          className="rounded-xl p-5"
          style={{
            background: 'rgba(184, 134, 11, 0.08)',
            border: '1px solid rgba(184, 134, 11, 0.15)'
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xl">👑</span>
              <span className="font-medium" style={{ color: '#8a6508' }}>升级会员</span>
            </div>
            <button 
              className="text-xs px-4 py-1.5 rounded-full"
              style={{ 
                background: 'linear-gradient(135deg, #b8860b 0%, #d4a84b 100%)',
                color: '#fff'
              }}
            >
              查看权益
            </button>
          </div>
          <div className="flex gap-3 text-xs" style={{ color: '#7a6f5d' }}>
            <div className="flex items-center gap-1">
              <span>✓</span>
              <span>无限AI对话</span>
            </div>
            <div className="flex items-center gap-1">
              <span>✓</span>
              <span>解锁高级命理师</span>
            </div>
            <div className="flex items-center gap-1">
              <span>✓</span>
              <span>专属解读报告</span>
            </div>
          </div>
        </div>

        {/* 功能菜单 */}
        <div 
          className="rounded-xl overflow-hidden"
          style={{
            background: 'rgba(255, 255, 255, 0.9)',
            border: '1px solid rgba(184, 134, 11, 0.15)'
          }}
        >
          {[
            { icon: '📜', label: '我的命盘', value: `${savedCharts.length}个命盘`, href: '/' },
            { icon: '💬', label: '咨询记录', value: `${records.length}条记录`, href: '/' },
            { icon: '🎁', label: '邀请好友', value: '获积分', href: '/' },
            { icon: '📋', label: '我的订单', value: '', href: '/' }
          ].map((item, i) => (
            <Link
              key={i}
              href={item.href}
              className="flex items-center px-5 py-4 transition-all hover:bg-black/[0.02]"
              style={{ borderBottom: i < 3 ? '1px solid rgba(184, 134, 11, 0.08)' : 'none' }}
            >
              <span className="text-xl mr-4">{item.icon}</span>
              <span className="flex-1 text-sm" style={{ color: '#3d3429' }}>{item.label}</span>
              {item.value && (
                <span className="text-xs" style={{ color: '#a89f8a' }}>{item.value}</span>
              )}
              <svg className="w-4 h-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="#a89f8a">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          ))}
        </div>

        {/* 最近咨询 */}
        <div 
          className="rounded-xl p-5"
          style={{
            background: 'rgba(255, 255, 255, 0.9)',
            border: '1px solid rgba(184, 134, 11, 0.15)'
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <span className="font-medium" style={{ color: '#3d3429' }}>最近咨询</span>
            <button className="text-xs" style={{ color: '#9b2335' }}>查看全部</button>
          </div>
          <div className="space-y-3">
            {records.slice(0, 2).map((record) => (
              <div 
                key={record.id}
                className="flex items-center gap-3 p-3 rounded-lg"
                style={{ background: 'rgba(184, 134, 11, 0.03)' }}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium" style={{ color: '#3d3429' }}>
                      {record.master}
                    </span>
                    <span 
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{
                        background: record.status === '已解答' ? 'rgba(91, 122, 100, 0.1)' : 'rgba(184, 134, 11, 0.1)',
                        color: record.status === '已解答' ? '#5d7a64' : '#8a6508'
                      }}
                    >
                      {record.status}
                    </span>
                  </div>
                  <p className="text-xs" style={{ color: '#7a6f5d' }}>{record.question}</p>
                </div>
                <span className="text-xs" style={{ color: '#a89f8a' }}>{record.date}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 分享邀请 */}
        <div 
          className="rounded-xl p-5 text-center"
          style={{
            background: 'rgba(155, 35, 53, 0.05)',
            border: '1px solid rgba(155, 35, 53, 0.1)'
          }}
        >
          <div className="text-2xl mb-2">🎁</div>
          <h3 className="font-medium mb-1" style={{ color: '#9b2335' }}>邀请好友，双倍积分</h3>
          <p className="text-xs mb-4" style={{ color: '#7a6f5d' }}>
            每邀请1位好友注册，双方各得50积分
          </p>
          <button 
            className="w-full py-3 rounded-xl text-white font-medium"
            style={{ background: 'linear-gradient(135deg, #9b2335 0%, #c41e3a 100%)' }}
          >
            立即邀请
          </button>
        </div>

        {/* 底部链接 */}
        <div className="flex justify-center gap-6 text-xs" style={{ color: '#a89f8a' }}>
          <button>帮助中心</button>
          <button>联系客服</button>
          <button>关于我们</button>
        </div>
      </main>
    </div>
  );
}
