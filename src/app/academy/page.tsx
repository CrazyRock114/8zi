'use client';

import { useState } from 'react';
import Link from 'next/link';

interface Article {
  id: string;
  title: string;
  summary: string;
  category: string;
  icon: string;
  content: string[];
}

const articles: Article[] = [
  {
    id: 'bazi-principle',
    title: '八字基础原理',
    summary: '了解四柱八字的起源与核心概念',
    category: '入门必读',
    icon: '📜',
    content: [
      '八字，又称四柱八字，是中国传统命理学的核心体系。',
      '四柱是指年柱、月柱、日柱、时柱，每柱由天干和地支组成，共八个字，故称八字。',
      '年柱代表祖辈和少年时期，月柱代表父母和青年时期，日柱代表自己和中青年时期，时柱代表子女和晚年。',
      '通过八字可以分析一个人的性格特点、命运走势、事业财运、感情婚姻等方面。',
    ],
  },
  {
    id: 'wuxing-theory',
    title: '五行学说详解',
    summary: '木火土金水，相生相克的宇宙规律',
    category: '基础理论',
    icon: '🌀',
    content: [
      '五行是指木、火、土、金、水五种基本物质及其运动变化规律。',
      '相生：木生火、火生土、土生金、金生水、水生木',
      '相克：木克土、土克水、水克火、火克金、金克木',
      '五行平衡是命理学的核心思想，过强或过弱都会影响命运的走向。',
    ],
  },
  {
    id: 'shishen-system',
    title: '十神体系解读',
    summary: '比肩、劫财到正印的十种关系',
    category: '核心概念',
    icon: '🔮',
    content: [
      '十神是以日主为中心，根据五行生克关系推演出的十种符号。',
      '同性相生为偏，异性相生为正：如日主为甲木，生我者为水，壬水为偏印，癸水为正印。',
      '十神代表：比肩、劫财、食神、伤官、偏财、正财、七杀、正官、偏印、正印。',
      '通过十神可以了解一个人在社会中的角色定位和人际关系。',
    ],
  },
  {
    id: 'dayun-liunian',
    title: '大运与流年',
    summary: '命运的时间轴与运势周期',
    category: '进阶知识',
    icon: '⏳',
    content: [
      '大运是从命盘推演出来的十年运势周期，每个人都会经历不同的大运。',
      '大运的吉凶会影响这十年内生活的整体走向。',
      '流年是指每一年的具体运势，由当年的天干地支决定。',
      '大运管十年，流年管一年，两者结合可以更精确地分析运势变化。',
    ],
  },
  {
    id: 'mingju-analysis',
    title: '命局分析要点',
    summary: '格局、用神与命局强弱',
    category: '分析技巧',
    icon: '🎯',
    content: [
      '命局分析需要综合考虑四柱的配合、五行的平衡、十神的关系等多个因素。',
      '格局是根据月支藏干推算出的命局类型，如正官格、七杀格等。',
      '用神是命局中最需要的五行，用神得力则运势顺畅。',
      '命局强弱即日主的强弱，过强需克泄，过弱需生扶。',
    ],
  },
  {
    id: 'professional-note',
    title: '关于命遇',
    summary: '专业性与免责声明',
    category: '使用须知',
    icon: '📋',
    content: [
      '命遇是一款融合AI技术的命理解读工具，旨在提供文化传承与娱乐参考。',
      '八字推算基于传统命理学说，AI解读为辅助参考，不构成专业命理服务。',
      '命运掌握在自己手中，命理分析仅供参考借鉴，切勿过度依赖。',
      '命遇祝你：知命而行，顺势而为，活出精彩人生。',
    ],
  },
];

const categories = ['全部', '入门必读', '基础理论', '核心概念', '进阶知识', '分析技巧', '使用须知'];

export default function AcademyPage() {
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('全部');

  const filteredArticles = selectedCategory === '全部' 
    ? articles 
    : articles.filter(a => a.category === selectedCategory);

  return (
    <div className="min-h-screen min-container pb-8">
      {/* 顶部背景 */}
      <div className="relative">
        <div className="h-16 bg-gradient-to-b from-rose-100/50 to-transparent" />
      </div>

      {/* 页面标题 */}
      <div className="px-4 -mt-10 mb-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="p-2 rounded-xl" style={{ background: 'rgba(255,255,255,0.8)' }}>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="#5a4a3a">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-base font-medium" style={{ color: '#3d3429' }}>命理百科</h1>
          <div className="w-9" />
        </div>
      </div>

      {!selectedArticle ? (
        <>
          {/* 分类标签 */}
          <div className="min-section">
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className="px-4 py-2 rounded-full text-sm whitespace-nowrap transition-all flex-shrink-0"
                  style={{
                    background: selectedCategory === cat 
                      ? 'rgba(155, 35, 53, 0.08)' 
                      : 'rgba(184, 134, 11, 0.04)',
                    color: selectedCategory === cat ? '#9f1239' : '#7a6f5d',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* 文章列表 */}
          <div className="min-section">
            <div className="space-y-3">
              {filteredArticles.map((article) => (
                <button
                  key={article.id}
                  onClick={() => setSelectedArticle(article)}
                  className="w-full p-4 rounded-xl text-left transition-all"
                  style={{ background: 'rgba(184, 134, 11, 0.04)' }}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{article.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-sm font-medium" style={{ color: '#3d3429' }}>
                          {article.title}
                        </h3>
                        <span className="text-xs px-2 py-0.5 rounded-full" 
                          style={{ background: 'rgba(184, 134, 11, 0.08)', color: '#7a6f5d' }}>
                          {article.category}
                        </span>
                      </div>
                      <p className="text-xs" style={{ color: '#7a6f5d' }}>
                        {article.summary}
                      </p>
                    </div>
                    <svg className="w-4 h-4 flex-shrink-0 mt-1" fill="none" viewBox="0 0 24 24" stroke="#7a6f5d">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          {/* 文章详情 */}
          <div className="min-section">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">{selectedArticle.icon}</span>
              <div>
                <span className="text-xs px-2 py-0.5 rounded-full" 
                  style={{ background: 'rgba(184, 134, 11, 0.08)', color: '#7a6f5d' }}>
                  {selectedArticle.category}
                </span>
                <h2 className="text-base font-medium mt-1" style={{ color: '#3d3429' }}>
                  {selectedArticle.title}
                </h2>
              </div>
            </div>

            <div className="space-y-3">
              {selectedArticle.content.map((paragraph, index) => (
                <p key={index} className="text-sm leading-relaxed" style={{ color: '#3d3429' }}>
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          {/* 返回按钮 */}
          <div className="min-section">
            <button
              onClick={() => setSelectedArticle(null)}
              className="w-full py-3 rounded-xl text-sm font-medium transition-all"
              style={{ background: 'rgba(122, 111, 93, 0.08)', color: '#7a6f5d' }}
            >
              返回目录
            </button>
          </div>
        </>
      )}
    </div>
  );
}
