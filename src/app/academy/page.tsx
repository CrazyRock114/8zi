'use client';

import { useState } from 'react';
import Link from 'next/link';

interface KnowledgeItem {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: '基础' | '五行' | '十神' | '大运';
  icon: string;
}

const knowledgeItems: KnowledgeItem[] = [
  {
    id: 'bazi-basics',
    title: '什么是八字？',
    summary: '了解四柱八字的基本概念',
    category: '基础',
    icon: '📖',
    content: `八字，又称四柱八字，是中国传统命理学的核心概念。它以一个人出生的年、月、日、时四个时间单位为基础，每个时间单位用天干和地支来表示，合起来就是八个字，故称"八字"。

**四柱的含义：**

• **年柱**：代表祖辈、少年时期（1-17岁）
• **月柱**：代表父母、青年时期（18-32岁）
• **日柱**：代表本人、婚姻、中年时期（33-47岁）
• **时柱**：代表子女、晚年时期（48岁以上）

**天干地支：**

天干有十个：甲、乙、丙、丁、戊、己、庚、辛、壬、癸
地支有十二个：子、丑、寅、卯、辰、巳、午、未、申、酉、戌、亥

年柱由年干和年支组成，月柱由月干和月支组成，以此类推。通过八字，我们可以分析一个人的性格特点、命运走势、事业财运、感情婚姻等多个方面。`
  },
  {
    id: 'wuxing-theory',
    title: '五行学说',
    summary: '木火土金水的相生相克',
    category: '五行',
    icon: '🪵',
    content: `五行学说是中国传统哲学的根基，也是八字命理的重要理论基础。五行包括木、火、土、金、水五种基本元素。

**五行属性：**

• **木**：代表生长、东方、青色、肝脏
• **火**：代表炎热、南方、红色、心脏
• **土**：代表承载、中央、黄色、脾脏
• **金**：代表收敛、西方、白色、肺脏
• **水**：代表流动、北方、黑色、肾脏

**相生关系：**
木生火 → 火生土 → 土生金 → 金生水 → 水生木

**相克关系：**
木克土 → 土克水 → 水克火 → 火克金 → 金克木

在八字中，通过分析五行分布的强弱，可以判断一个人的性格特点和运势走向。五行平衡者往往性格平和、运势稳定；五行偏枯者则可能在某些方面特别突出，但在其他方面有所欠缺。`
  },
  {
    id: 'tenshen',
    title: '十神体系',
    summary: '比肩、劫财、正官...的含义',
    category: '十神',
    icon: '✨',
    content: `十神是八字中用来分析人际关系和性格的重要概念，是以日干为中心，与其他天干产生的生克关系来命名的。

**十神分类：**

**同性相生相克：**
• 比我者为比肩（同性）
• 劫财（异性）
• 我生者为食神（同性）、伤官（异性）
• 我克者为偏财（同性）、正财（异性）
• 克我者为七杀（同性）、正官（异性）
• 生我者为偏印（同性）、正印（异性）

**十神对应的性格：**

• 比肩/劫财：独立、自主、竞争
• 食神/伤官：才华、创意、表达能力
• 正财/偏财：理财能力、物质追求
• 正官/七杀：领导力、事业心、规矩
• 正印/偏印：学识、智慧、贵人运

通过分析八字中的十神组合，可以了解一个人在事业、感情、人际等方面的特点和运势。`
  },
  {
    id: 'dayun',
    title: '大运与流年',
    summary: '如何看懂命运的时间轴',
    category: '大运',
    icon: '⏳',
    content: `大运和流年是八字命理中用来推算不同时间段运势的重要概念。

**大运：**

大运是以十年为一个周期的运势变化。每个人从出生开始，每隔十年就会进入一个新的大运。大运分析需要结合八字原局，看大运的五行对命局的影响。

• 大运帮扶日主：运势上升，事事顺心
• 大运克制日主：运势低迷，需谨慎行事
• 大运生助日主：事业财运佳，抓住机遇

**流年：**

流年就是每一年的运势。通过分析流年的天干地支与八字、大运的关系，可以判断当年具体的吉凶祸福。

**如何运用：**

• 整体把握：先看大运趋势，了解这十年的基调
• 具体分析：再看流年细节，预测当年的具体变化
• 趋吉避凶：了解不利年份，提前做好规划

命理学不是宿命论，而是帮助我们更好地认识自己、把握机遇的工具。`
  },
  {
    id: 'mingjudu',
    title: '如何看命局强弱',
    summary: '判断日主旺衰的要点',
    category: '基础',
    icon: '🔮',
    content: `命局强弱是八字分析的基础，它决定了后续用神的取用和运势的判断。

**什么是日主：**

日主就是日干，代表命主本人。日主的强弱取决于：
1. 得令程度（出生月份的地支是否帮扶日干）
2. 得地程度（八字中是否有同类地支支持）
3. 得助程度（天干是否有同我或生我的字）
4. 势能程度（综合评估五行气势）

**旺衰判断：**

• **旺**：得令、得地、得助三者中有两项以上
• **从旺**：日主极旺，其他五行无法制约
• **衰**：得令、得地、得助三者中有两项以上不足
• **从弱**：日主极弱，只能顺势而行

**用神取用：**

• 日主旺：需要克、泄、耗，平衡命局
• 日主衰：需要生、助扶，增强日主

命局强弱的判断需要综合分析，是八字论命的基础功夫。`
  },
  {
    id: 'professional',
    title: '命遇的专业性',
    summary: '我们的命理解读有何不同',
    category: '基础',
    icon: '💎',
    content: `命遇致力于为您提供专业、可靠的命理服务。

**我们的优势：**

• **精准排盘**：基于传统历法与现代时间标准的精确转换
• **专业算法**：融合多部经典命理著作的分析逻辑
• **AI辅助**：六位专业AI命理师，提供个性化解读
• **持续学习**：命理知识库不断更新完善

**我们的理念：**

命理学是中华传统文化的瑰宝，但传统也需要与时俱进。我们相信：
1. 命理是认识自我的工具，而非绝对预言
2. 运势好坏与个人努力息息相关
3. 了解命运是为了更好地把握人生

**温馨提示：**

• 八字分析仅供参考，不能替代专业心理咨询
• 重大决策请多方考量，理性判断
• 命理是文化传承，我们尊重每一位用户

命遇，与您一同探索命运的奥秘。`
  }
];

export default function AcademyPage() {
  const [selectedItem, setSelectedItem] = useState<KnowledgeItem | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('全部');

  const categories = ['全部', '基础', '五行', '十神', '大运'];
  
  const filteredItems = activeCategory === '全部' 
    ? knowledgeItems 
    : knowledgeItems.filter(item => item.category === activeCategory);

  if (selectedItem) {
    return (
      <div className="min-h-screen single-container pb-8">
        {/* 顶部背景 */}
        <div className="relative">
          <div className="h-16 bg-gradient-to-b from-rose-100/50 to-transparent" />
        </div>

        {/* 主内容 - 单卡片 */}
        <div className="relative -mt-8">
          <div className="single-card">
            {/* 标题栏 */}
            <div className="single-section">
              <div className="flex items-center justify-between">
                <button 
                  onClick={() => setSelectedItem(null)}
                  className="p-2 -ml-2 rounded-xl hover:bg-gray-100/50 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="#5a4a3a">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <h1 className="text-base font-medium" style={{ color: '#3d3429' }}>
                  {selectedItem.title}
                </h1>
                <div className="w-9" />
              </div>
            </div>

            <div className="single-divider" />

            {/* 内容 */}
            <div className="single-section">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl">{selectedItem.icon}</span>
                <span 
                  className="text-xs px-2.5 py-1 rounded-full"
                  style={{ background: 'rgba(155, 35, 53, 0.08)', color: '#9f1239' }}
                >
                  {selectedItem.category}
                </span>
              </div>
              
              <div 
                className="text-sm"
                style={{ color: '#3d3429', lineHeight: '2' }}
              >
                {selectedItem.content.split('\n\n').map((paragraph, idx) => (
                  <p key={idx} className="mb-4" style={{ 
                    textAlign: paragraph.startsWith('•') || paragraph.startsWith('木') || paragraph.startsWith('相') ? 'left' : 'justify'
                  }}>
                    {paragraph.split('**').map((part, i) => 
                      i % 2 === 1 ? <strong key={i} className="font-medium" style={{ color: '#9f1239' }}>{part}</strong> : part
                    )}
                  </p>
                ))}
              </div>
            </div>

            {/* 相关推荐 */}
            {knowledgeItems.filter(item => item.id !== selectedItem.id && item.category === selectedItem.category).length > 0 && (
              <>
                <div className="single-divider" />
                <div className="single-section">
                  <h3 className="text-sm font-medium mb-3" style={{ color: '#3d3429' }}>相关阅读</h3>
                  <div className="space-y-3">
                    {knowledgeItems
                      .filter(item => item.id !== selectedItem.id && item.category === selectedItem.category)
                      .slice(0, 2)
                      .map(item => (
                        <button
                          key={item.id}
                          onClick={() => setSelectedItem(item)}
                          className="w-full p-4 rounded-xl text-left transition-all hover:bg-gray-50/50"
                          style={{ background: 'rgba(184, 134, 11, 0.04)' }}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{item.icon}</span>
                            <div>
                              <div className="text-sm font-medium" style={{ color: '#3d3429' }}>{item.title}</div>
                              <div className="text-xs" style={{ color: '#7a6f5d' }}>{item.summary}</div>
                            </div>
                          </div>
                        </button>
                      ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* 返回链接 */}
        <div className="relative px-4 mt-4 text-center">
          <Link href="/" className="text-sm" style={{ color: '#9f1239' }}>
            ← 返回首页
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen single-container pb-8">
      {/* 顶部背景 - 紧凑设计 */}
      <div className="relative">
        <div className="h-20 bg-gradient-to-b from-rose-100/50 to-transparent" />
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 pt-4">
          <Link href="/" className="p-2 rounded-xl hover:bg-white/50 transition-colors" style={{ background: 'rgba(255,255,255,0.5)' }}>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="#5a4a3a">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div className="text-center">
            <div className="text-2xl">📚</div>
            <h1 className="text-sm font-medium" style={{ color: '#3d3429' }}>命理百科</h1>
          </div>
          <div className="w-10" />
        </div>
      </div>

      {/* 主内容 - 单卡片 */}
      <div className="relative -mt-12">
        <div className="single-card">
          {/* 说明 */}
          <div className="single-section">
            <p className="text-sm text-center" style={{ color: '#7a6f5d', lineHeight: '1.8' }}>
              了解命理知识，帮助你更好地读懂自己的命盘
            </p>
          </div>

          <div className="single-divider" />

          {/* 分类筛选 */}
          <div className="single-section">
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className="px-4 py-2 rounded-full text-sm whitespace-nowrap transition-all"
                  style={{
                    background: activeCategory === cat ? '#9f1239' : 'rgba(184, 134, 11, 0.08)',
                    color: activeCategory === cat ? '#fff' : '#7a6f5d',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="single-divider" />

          {/* 知识列表 */}
          <div className="single-section">
            <div className="space-y-3">
              {filteredItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className="w-full p-4 rounded-xl text-left transition-all hover:bg-gray-50/50"
                  style={{ background: 'rgba(155, 35, 53, 0.03)' }}
                >
                  <div className="flex items-start gap-4">
                    <span className="text-3xl">{item.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium" style={{ color: '#3d3429' }}>{item.title}</span>
                        <span 
                          className="text-xs px-2 py-0.5 rounded-full"
                          style={{ background: 'rgba(184, 134, 11, 0.08)', color: '#b8860b' }}
                        >
                          {item.category}
                        </span>
                      </div>
                      <p className="text-sm" style={{ color: '#7a6f5d' }}>{item.summary}</p>
                    </div>
                    <svg className="w-5 h-5 mt-1" fill="none" viewBox="0 0 24 24" stroke="#a89f8a">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
