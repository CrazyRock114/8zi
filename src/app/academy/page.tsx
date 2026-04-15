'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function AcademyPage() {
  const [activeTab, setActiveTab] = useState<'course' | 'knowledge'>('course');

  const courses = [
    {
      id: 1,
      title: '八字入门：四柱基础',
      desc: '了解年柱、月柱、日柱、时柱的基本概念',
      level: '入门',
      lessons: 8,
      icon: '📚'
    },
    {
      id: 2,
      title: '五行学说精讲',
      desc: '木火土金水的相生相克与五行平衡',
      level: '基础',
      lessons: 12,
      icon: '🪵'
    },
    {
      id: 3,
      title: '十神体系详解',
      desc: '比肩、劫财、食神、正官...十神的含义与关系',
      level: '进阶',
      lessons: 15,
      icon: '⚔️'
    },
    {
      id: 4,
      title: '命局分析实战',
      desc: '如何综合分析一个完整的命盘',
      level: '高级',
      lessons: 10,
      icon: '🎯'
    }
  ];

  const articles = [
    {
      id: 1,
      title: '为什么同八字的人命运不同？',
      category: '原理',
      views: '2.3万',
      icon: '🤔'
    },
    {
      id: 2,
      title: '流年、大运、命局的关系',
      category: '进阶',
      views: '1.8万',
      icon: '🔮'
    },
    {
      id: 3,
      title: '从八字看你的天赋与潜能',
      category: '应用',
      views: '3.1万',
      icon: '✨'
    }
  ];

  const levelColors: Record<string, { bg: string; text: string }> = {
    '入门': { bg: 'rgba(91, 122, 100, 0.1)', text: '#5d7a64' },
    '基础': { bg: 'rgba(90, 122, 138, 0.1)', text: '#5a7a8a' },
    '进阶': { bg: 'rgba(184, 134, 11, 0.1)', text: '#8a6508' },
    '高级': { bg: 'rgba(155, 35, 53, 0.1)', text: '#9b2335' }
  };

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
            命理学院
          </h1>
          <div className="w-10" />
        </div>
      </header>

      <main className="px-6 py-6 space-y-6">
        {/* 八字原理介绍 */}
        <div 
          className="rounded-2xl p-6"
          style={{
            background: 'linear-gradient(135deg, rgba(26, 22, 18, 0.95) 0%, rgba(42, 35, 32, 0.95) 100%)',
            color: '#f5ede3'
          }}
        >
          <h2 className="text-lg font-medium mb-3 flex items-center gap-2">
            <span>📖</span>
            <span style={{ color: '#d4a84b' }}>命理之源</span>
          </h2>
          <p className="text-sm leading-relaxed opacity-80 mb-4">
            八字，又称四柱八字，是以一个人出生的年、月、日、时四个时间单位，
            配合天干地支，演绎出的命理符号体系。
          </p>
          <div className="grid grid-cols-4 gap-3 text-center">
            {['年柱', '月柱', '日柱', '时柱'].map((item, i) => (
              <div key={i} className="p-3 rounded-lg" style={{ background: 'rgba(255, 255, 255, 0.05)' }}>
                <div className="text-2xl mb-1">{['🌲', '🔥', '⛰️', '💧'][i]}</div>
                <div className="text-xs opacity-60">{item}</div>
              </div>
            ))}
          </div>
          <p className="text-xs mt-4 opacity-60 text-center">
            源自《渊海子平》《滴天髓》等经典，历经千年智慧沉淀
          </p>
        </div>

        {/* Tab切换 */}
        <div className="flex rounded-xl overflow-hidden" style={{ background: 'rgba(184, 134, 11, 0.08)' }}>
          <button
            onClick={() => setActiveTab('course')}
            className={`flex-1 py-3 text-sm font-medium transition-all ${
              activeTab === 'course' ? 'text-white' : ''
            }`}
            style={activeTab === 'course' ? { background: '#9b2335' } : { color: '#7a6f5d' }}
          >
            📚 课程
          </button>
          <button
            onClick={() => setActiveTab('knowledge')}
            className={`flex-1 py-3 text-sm font-medium transition-all ${
              activeTab === 'knowledge' ? 'text-white' : ''
            }`}
            style={activeTab === 'knowledge' ? { background: '#9b2335' } : { color: '#7a6f5d' }}
          >
            📝 知识
          </button>
        </div>

        {/* 课程列表 */}
        {activeTab === 'course' && (
          <div className="space-y-4">
            {courses.map((course) => (
              <div
                key={course.id}
                className="rounded-xl p-5 transition-all hover:scale-[1.01]"
                style={{
                  background: 'rgba(255, 255, 255, 0.9)',
                  border: '1px solid rgba(184, 134, 11, 0.15)',
                  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.05)'
                }}
              >
                <div className="flex items-start gap-4">
                  <div 
                    className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl"
                    style={{ background: 'rgba(184, 134, 11, 0.08)' }}
                  >
                    {course.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium" style={{ color: '#3d3429' }}>{course.title}</h3>
                      <span 
                        className="text-xs px-2 py-0.5 rounded-full"
                        style={{ background: levelColors[course.level].bg, color: levelColors[course.level].text }}
                      >
                        {course.level}
                      </span>
                    </div>
                    <p className="text-sm" style={{ color: '#7a6f5d' }}>{course.desc}</p>
                    <div className="mt-2 flex items-center gap-4">
                      <span className="text-xs" style={{ color: '#a89f8a' }}>
                        {course.lessons}课时
                      </span>
                      <button 
                        className="text-xs px-3 py-1 rounded-full"
                        style={{ 
                          background: 'rgba(155, 35, 53, 0.08)',
                          color: '#9b2335'
                        }}
                      >
                        开始学习
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 知识文章 */}
        {activeTab === 'knowledge' && (
          <div className="space-y-4">
            {articles.map((article) => (
              <div
                key={article.id}
                className="rounded-xl p-5 transition-all hover:scale-[1.01]"
                style={{
                  background: 'rgba(255, 255, 255, 0.9)',
                  border: '1px solid rgba(184, 134, 11, 0.15)',
                  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.05)'
                }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xl">{article.icon}</span>
                  <span 
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{ 
                      background: 'rgba(184, 134, 11, 0.08)',
                      color: '#8a6508'
                    }}
                  >
                    {article.category}
                  </span>
                </div>
                <h3 className="font-medium mb-2" style={{ color: '#3d3429' }}>{article.title}</h3>
                <div className="flex items-center justify-between">
                  <span className="text-xs" style={{ color: '#a89f8a' }}>👁️ {article.views}</span>
                  <button 
                    className="text-xs"
                    style={{ color: '#9b2335' }}
                  >
                    阅读全文 →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 学习进度卡片 */}
        <div 
          className="rounded-xl p-5"
          style={{
            background: 'rgba(184, 134, 11, 0.05)',
            border: '1px solid rgba(184, 134, 11, 0.1)'
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium" style={{ color: '#3d3429' }}>我的学习进度</span>
            <span className="text-xs" style={{ color: '#7a6f5d' }}>银卡会员</span>
          </div>
          <div className="flex items-center gap-4">
            <div 
              className="w-16 h-16 rounded-full flex items-center justify-center text-xl font-medium"
              style={{ 
                background: 'linear-gradient(135deg, #9b2335 0%, #c41e3a 100%)',
                color: '#fff'
              }}
            >
              2/10
            </div>
            <div className="flex-1">
              <div className="flex justify-between text-xs mb-1" style={{ color: '#7a6f5d' }}>
                <span>完成课程</span>
                <span>20%</span>
              </div>
              <div 
                className="h-2 rounded-full overflow-hidden"
                style={{ background: 'rgba(184, 134, 11, 0.15)' }}
              >
                <div 
                  className="h-full rounded-full"
                  style={{ width: '20%', background: 'linear-gradient(90deg, #9b2335 0%, #c41e3a 100%)' }}
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
