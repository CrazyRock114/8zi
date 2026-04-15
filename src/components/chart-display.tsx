'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { type BaziChart } from '@/lib/bazi';
import { MASTERS, MASTER_IMAGES, type Master } from '@/lib/ai-master';
import MasterDialog from '@/components/master-dialog';

interface ChartDisplayProps {
  chart: BaziChart;
  analysis: {
    personality: string;
    strengths: string[];
    weaknesses: string[];
    suitableCareers: string[];
    advice: string;
  };
  onBack: () => void;
  onShare?: () => void;
  onUnlockFull?: () => void;
}

export function ChartDisplay({ chart, analysis, onBack }: ChartDisplayProps) {
  const [copied, setCopied] = useState(false);
  const [showScrollHint, setShowScrollHint] = useState(false);
  const [selectedShensha, setSelectedShensha] = useState<string | null>(null);
  const [selectedMaster, setSelectedMaster] = useState<Master | null>(null);
  const mainRef = useRef<HTMLDivElement>(null);

  // 神煞含义配置
  const shenshaDescriptions: Record<string, string> = {
    '桃花': '主感情、魅力、桃花运。命带桃花者多情感丰富，人缘较好。',
    '驿马': '主变动、迁移、奔波。命带驿马者一生走动较多，适宜外出发展。',
    '文昌': '主学业、智慧、文采。命带文昌者头脑聪慧，学业运势佳。',
    '天乙贵人': '主贵人相助、逢凶化吉。命带天乙贵人者常有贵人扶持。',
    '将星': '主领导能力、权力。命带将星者具有组织管理才能。',
    '华盖': '主才艺、孤独、宗教缘。命带华盖者多才多艺，喜好玄学文化。',
    '羊刃': '主刚强、冲动、意外。命带羊刃者性格刚烈，需注意意外伤害。',
    '空亡': '主空缺、不实、变化。命带空亡者做事易有波折，需踏实努力。',
    '太极贵人': '主聪明好学、有悟性。命带太极贵人者对神秘事物有天赋。',
    '学堂': '主学业成就、学历。命带学堂者学业运势强，易有学术成就。',
    '金舆': '主车马、财运。命带金舆者财运较好，适宜经商或投资。',
    '红鸾': '主婚姻、喜庆。命带红鸾者婚姻缘分较重，易有婚恋之喜。',
    '天喜': '主吉庆、喜悦。命带天喜者常有好事发生，心情愉悦。',
    '孤辰': '主孤独、六亲缘薄。命带孤辰者需注意人际关系的维护。',
    '寡宿': '主孤独、婚姻晚。命带寡宿者感情运势需多加关注。',
  };

  const elementColors: Record<string, string> = {
    '木': '#5d7a64',
    '火': '#c41e3a',
    '土': '#b8860b',
    '金': '#6b7a8a',
    '水': '#5a7a8a'
  };

  const elementEmojis: Record<string, string> = {
    '木': '🌲',
    '火': '🔥',
    '土': '🏔️',
    '金': '🪙',
    '水': '💧'
  };

  const fiveElements = chart.fiveElements;
  const maxCount = Math.max(...Object.values(fiveElements), 1);

  // 滚动到顶部
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // 延迟显示下滑提示
    const hintTimer = setTimeout(() => setShowScrollHint(true), 1500);
    return () => clearTimeout(hintTimer);
  }, []);

  // 监听滚动 - 判断是否滑到底
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;
      const scrollBottom = docHeight - winHeight - scrollTop;
      
      // 当滚动超过100px或者接近底部时隐藏提示
      if (scrollTop > 100 || scrollBottom < 150) {
        setShowScrollHint(false);
      } else {
        // 向上滚动时重新显示
        setShowScrollHint(true);
      }
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleShare = () => {
    const shareText = `我的命盘：${chart.yearPillar} · ${chart.monthPillar} · ${chart.dayPillar} · ${chart.hourPillar}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div 
      className="min-h-screen pb-36 mystical-bg relative"
      ref={mainRef}
    >
      {/* 顶部导航 */}
      <header 
        className="sticky top-0 z-50 px-4 py-3 glass-card mx-4 mt-4 rounded-2xl"
        style={{ backdropFilter: 'blur(20px)' }}
      >
        <div className="flex items-center">
          <button onClick={onBack} className="p-2 -ml-2 rounded-xl hover:bg-white/50 transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="#2d2a26">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="flex-1 text-center text-lg font-medium" style={{ color: '#2d2a26' }}>我的命盘</h1>
          <button onClick={handleShare} className="p-2 -mr-2 rounded-xl hover:bg-white/50 transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="#d4a84b">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
            </svg>
          </button>
        </div>
      </header>

      {/* 复制成功提示 */}
      {copied && (
        <div 
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full text-sm glass-card"
        >
          已复制到剪贴板
        </div>
      )}

      {/* 主内容 - 卡片有全局padding，只需顶部间距 */}
      <main className="pt-6 space-y-5">
        {/* 四柱命盘 */}
        <div 
          className="glass-card-dark animate-fade-in-up"
        >
          <div className="text-center mb-5">
            <div className="text-sm mb-2" style={{ color: 'rgba(255,255,255,0.5)' }}>四柱八字</div>
            <div 
              className="text-xl font-medium tracking-wider"
              style={{ color: '#d4a84b', letterSpacing: '0.15em' }}
            >
              {chart.yearPillar} · {chart.monthPillar} · {chart.dayPillar} · {chart.hourPillar}
            </div>
            <div className="text-sm mt-2" style={{ color: 'rgba(255,255,255,0.5)' }}>
              {chart.nayin} · {chart.mingGong}宫
            </div>
            {/* 出生信息 */}
            {chart.birthDate && (
              <div className="flex items-center justify-center gap-3 text-xs mt-2" style={{ color: 'rgba(255,255,255,0.4)' }}>
                <span>📅 {chart.birthDate}</span>
                {chart.birthHour != null && <span>🕐 {chart.birthHour.toString().padStart(2, '0')}:00</span>}
                {chart.gender && <span>⚧ {chart.gender}</span>}
              </div>
            )}
          </div>

          {/* 命盘图示 */}
          <div className="relative flex justify-center mb-4">
            <div className="relative">
              {/* 外圈 */}
              <div 
                className="w-40 h-40 rounded-full flex items-center justify-center"
                style={{ 
                  border: '2px solid rgba(212, 168, 75, 0.4)',
                  background: 'rgba(0, 0, 0, 0.3)',
                  boxShadow: '0 0 30px rgba(212, 168, 75, 0.1) inset'
                }}
              >
                <div 
                  className="w-32 h-32 rounded-full flex items-center justify-center"
                  style={{ border: '1px solid rgba(212, 168, 75, 0.3)' }}
                >
                  <div className="text-center">
                    <div className="text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>日主</div>
                    <div className="text-3xl" style={{ color: '#d4a84b' }}>{chart.dayStem}</div>
                    <div className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.5)' }}>{chart.dayBranch}时</div>
                  </div>
                </div>
              </div>
              
              {/* 四角标注 */}
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 text-center">
                <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>年柱</div>
                <div className="text-base" style={{ color: '#f0d78c' }}>{chart.yearStem}{chart.yearBranch}</div>
              </div>
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-center">
                <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>时柱</div>
                <div className="text-base" style={{ color: '#f0d78c' }}>{chart.hourStem}{chart.hourBranch}</div>
              </div>
              <div className="absolute top-1/2 -left-2 -translate-y-1/2 text-center">
                <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>月柱</div>
                <div className="text-base" style={{ color: '#f0d78c' }}>{chart.monthStem}{chart.monthBranch}</div>
              </div>
              <div className="absolute top-1/2 -right-2 -translate-y-1/2 text-center">
                <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>十神</div>
                <div className="text-sm" style={{ color: '#e85a6b' }}>{chart.tenGods.hour[0]}</div>
              </div>
            </div>
          </div>
        </div>

        {/* 五行分布 - 雷达图 */}
        <div 
          className="glass-card animate-fade-in-up"
          style={{ animationDelay: '0.1s' }}
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium" style={{ color: '#2d2a26' }}>五行分布</span>
            <span className="text-xs px-3 py-1 rounded-full tag-gold">
              {chart.dayMasterStrength}
            </span>
          </div>
          
          {/* 雷达图 */}
          <div className="flex items-center justify-center py-2">
            {(() => {
              const size = 160;
              const center = size / 2;
              const maxRadius = 55;
              const labelRadius = 75;
              const levels = 4;
              const elements = ['木', '火', '土', '金', '水'];

              const getPoint = (index: number, value: number) => {
                const angle = (index * 72 - 90) * Math.PI / 180;
                const radius = (value / 8) * maxRadius;
                return {
                  x: center + radius * Math.cos(angle),
                  y: center + radius * Math.sin(angle),
                };
              };

              const getLabelPoint = (index: number) => {
                const angle = (index * 72 - 90) * Math.PI / 180;
                return {
                  x: center + labelRadius * Math.cos(angle),
                  y: center + labelRadius * Math.sin(angle),
                };
              };

              const gridLines = [];
              for (let level = 1; level <= levels; level++) {
                const points = [];
                for (let i = 0; i < 5; i++) {
                  const point = getPoint(i, level * 2);
                  points.push(`${point.x},${point.y}`);
                }
                gridLines.push(
                  <polygon
                    key={`grid-${level}`}
                    points={points.join(' ')}
                    fill="none"
                    stroke="rgba(212, 168, 75, 0.15)"
                    strokeWidth="1"
                  />
                );
              }

              const axisLines = [];
              for (let i = 0; i < 5; i++) {
                const point = getPoint(i, 8);
                axisLines.push(
                  <line
                    key={`axis-${i}`}
                    x1={center}
                    y1={center}
                    x2={point.x}
                    y2={point.y}
                    stroke="rgba(212, 168, 75, 0.2)"
                    strokeWidth="1"
                  />
                );
              }

              const dataPoints = elements.map((el, i) => {
                const value = fiveElements[el] || 0;
                return getPoint(i, value);
              });
              const dataPath = dataPoints.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ') + ' Z';

              const dataPointElements = dataPoints.map((p, i) => (
                <circle
                  key={`point-${i}`}
                  cx={p.x}
                  cy={p.y}
                  r="4"
                  fill={elementColors[elements[i]]}
                  stroke="white"
                  strokeWidth="2"
                />
              ));

              const labels = elements.map((el, i) => {
                const point = getLabelPoint(i);
                const value = fiveElements[el] || 0;
                return (
                  <g key={`label-${i}`}>
                    <text
                      x={point.x}
                      y={point.y - 6}
                      textAnchor="middle"
                      fontSize="10"
                      fill={elementColors[el]}
                      fontWeight="600"
                    >
                      {value}
                    </text>
                    <text
                      x={point.x}
                      y={point.y + 8}
                      textAnchor="middle"
                      fontSize="10"
                      fill="#8b8578"
                    >
                      {elementEmojis[el]}{el}
                    </text>
                  </g>
                );
              });

              return (
                <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                  {gridLines}
                  {axisLines}
                  <path
                    d={dataPath}
                    fill="rgba(212, 168, 75, 0.2)"
                    stroke="#d4a84b"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  {dataPointElements}
                  {labels}
                </svg>
              );
            })()}
          </div>
          <p className="text-xs text-center mt-2" style={{ color: '#8b8578' }}>
            木 · 火 · 土 · 金 · 水
          </p>
        </div>

        {/* 性格分析 */}
        <div 
          className="glass-card animate-fade-in-up"
          style={{ animationDelay: '0.2s' }}
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xl">🧘</span>
            <span className="text-sm font-medium" style={{ color: '#2d2a26' }}>性格特点</span>
          </div>
          <p className="leading-relaxed text-sm" style={{ color: '#2d2a26', lineHeight: '1.8' }}>
            {analysis.personality}
          </p>
          {analysis.strengths.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {analysis.strengths.map((strength, i) => (
                <span key={i} className="px-3 py-1.5 rounded-full text-xs tag-gold">
                  {strength}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* 神煞 */}
        {chart.shenshas.length > 0 && (
          <div className="glass-card animate-fade-in-up" style={{ animationDelay: '0.25s' }}>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl">✨</span>
              <span className="text-sm font-medium" style={{ color: '#2d2a26' }}>命带神煞</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {chart.shenshas.map((shensha, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedShensha(selectedShensha === shensha ? null : shensha)}
                  className="px-4 py-2 rounded-xl text-sm transition-all flex items-center gap-2"
                  style={{
                    background: selectedShensha === shensha ? 'rgba(196, 30, 58, 0.1)' : 'rgba(212, 168, 75, 0.1)',
                    border: selectedShensha === shensha ? '1px solid rgba(196, 30, 58, 0.2)' : '1px solid rgba(212, 168, 75, 0.15)',
                    color: selectedShensha === shensha ? '#c41e3a' : '#8b7355',
                  }}
                >
                  <span>{shensha}</span>
                  <svg 
                    className={`w-3 h-3 transition-transform ${selectedShensha === shensha ? 'rotate-180' : ''}`} 
                    fill="none" viewBox="0 0 24 24" stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              ))}
            </div>
            
            {/* 神煞含义提示 */}
            {selectedShensha && shenshaDescriptions[selectedShensha] && (
              <div className="mt-3 p-3 rounded-xl" style={{ background: 'rgba(212, 168, 75, 0.08)' }}>
                <div className="flex items-start gap-2">
                  <span className="text-base">💡</span>
                  <div>
                    <div className="text-sm font-medium mb-1" style={{ color: '#c41e3a' }}>{selectedShensha}</div>
                    <p className="text-xs leading-relaxed" style={{ color: '#2d2a26' }}>
                      {shenshaDescriptions[selectedShensha]}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* AI命理师入口 - 优化选择 */}
        <div className="glass-card animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xl">💬</span>
            <span className="text-sm font-medium" style={{ color: '#2d2a26' }}>AI命理师</span>
          </div>
          
          {/* 免费命理师 */}
          <button 
            onClick={() => setSelectedMaster(MASTERS.find(m => m.id === 'ziping')!)}
            className="w-full p-3 rounded-xl transition-all mb-2 text-left"
            style={{ background: 'rgba(196, 30, 58, 0.06)' }}
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0">
                <img 
                  src={MASTER_IMAGES['ziping']?.fantasy} 
                  alt="子平居士" 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/default-avatar.png';
                  }}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium" style={{ color: '#2d2a26' }}>子平居士</span>
                  <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(139, 133, 120, 0.1)', color: '#8b8578' }}>免费</span>
                </div>
                <div className="text-xs mt-0.5" style={{ color: '#8b8578' }}>格局判断、用神取用、命局分析</div>
              </div>
              <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="#8b8578">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </button>

          {/* 银卡命理师 */}
          <div className="grid grid-cols-2 gap-2 mb-2">
            <button 
              onClick={() => setSelectedMaster(MASTERS.find(m => m.id === 'lingxi')!)}
              className="p-3 rounded-xl transition-all text-center"
              style={{ background: 'rgba(212, 168, 75, 0.08)' }}
            >
              <div className="w-14 h-14 mx-auto rounded-xl overflow-hidden mb-2">
                <img 
                  src={MASTER_IMAGES['lingxi']?.fantasy} 
                  alt="灵犀真人" 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/default-avatar.png';
                  }}
                />
              </div>
              <div className="text-sm font-medium" style={{ color: '#2d2a26' }}>灵犀真人</div>
              <div className="text-xs mt-0.5" style={{ color: '#8b8578' }}>日常咨询、情感分析</div>
              <span className="text-xs px-2 py-0.5 rounded-full mt-1 inline-block" style={{ background: 'rgba(113, 128, 150, 0.1)', color: '#718096' }}>银卡</span>
            </button>
            <button 
              onClick={() => setSelectedMaster(MASTERS.find(m => m.id === 'yuxi')!)}
              className="p-3 rounded-xl transition-all text-center"
              style={{ background: 'rgba(212, 168, 75, 0.08)' }}
            >
              <div className="w-14 h-14 mx-auto rounded-xl overflow-hidden mb-2">
                <img 
                  src={MASTER_IMAGES['yuxi']?.fantasy} 
                  alt="玉兮仙子" 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/default-avatar.png';
                  }}
                />
              </div>
              <div className="text-sm font-medium" style={{ color: '#2d2a26' }}>玉兮仙子</div>
              <div className="text-xs mt-0.5" style={{ color: '#8b8578' }}>姻缘测算、桃花运势</div>
              <span className="text-xs px-2 py-0.5 rounded-full mt-1 inline-block" style={{ background: 'rgba(113, 128, 150, 0.1)', color: '#718096' }}>银卡</span>
            </button>
          </div>

          {/* 高级会员 */}
          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={() => setSelectedMaster(MASTERS.find(m => m.id === 'xuanji')!)}
              className="p-3 rounded-xl transition-all text-center"
              style={{ background: 'rgba(196, 30, 58, 0.06)' }}
            >
              <div className="w-14 h-14 mx-auto rounded-xl overflow-hidden mb-2">
                <img 
                  src={MASTER_IMAGES['xuanji']?.fantasy} 
                  alt="玄机散人" 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/default-avatar.png';
                  }}
                />
              </div>
              <div className="text-sm font-medium" style={{ color: '#2d2a26' }}>玄机散人</div>
              <div className="text-xs mt-0.5" style={{ color: '#8b8578' }}>事业决策</div>
              <span className="text-xs px-2 py-0.5 rounded-full mt-1 inline-block" style={{ background: 'rgba(212, 168, 75, 0.15)', color: '#b8860b' }}>金卡</span>
            </button>
            <button 
              onClick={() => setSelectedMaster(MASTERS.find(m => m.id === 'xingchen')!)}
              className="p-3 rounded-xl transition-all text-center"
              style={{ background: 'rgba(196, 30, 58, 0.06)' }}
            >
              <div className="w-14 h-14 mx-auto rounded-xl overflow-hidden mb-2">
                <img 
                  src={MASTER_IMAGES['xingchen']?.fantasy} 
                  alt="星辰圣女" 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/default-avatar.png';
                  }}
                />
              </div>
              <div className="text-sm font-medium" style={{ color: '#2d2a26' }}>星辰圣女</div>
              <div className="text-xs mt-0.5" style={{ color: '#8b8578' }}>命运启示</div>
              <span className="text-xs px-2 py-0.5 rounded-full mt-1 inline-block" style={{ background: 'rgba(196, 30, 58, 0.15)', color: '#c41e3a' }}>SVIP</span>
            </button>
          </div>

          <p className="text-xs text-center mt-3" style={{ color: '#8b8578' }}>
            点击头像，了解详情并开始对话
          </p>
        </div>

        {/* 命理师详情弹窗 */}
        {selectedMaster && (
          <MasterDialog 
            master={selectedMaster} 
            onClose={() => setSelectedMaster(null)} 
          />
        )}

        {/* 底部下滑提示浮标 - 滚动到底或向上滚动时隐藏 */}
        <div 
          className={`fixed bottom-24 left-1/2 -translate-x-1/2 z-40 transition-all duration-300 ${
            showScrollHint ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
          }`}
        >
          <div className="glass-card px-5 py-3 rounded-full shadow-lg flex items-center gap-2">
            <span className="text-sm" style={{ color: '#2d2a26' }}>继续下滑查看更多</span>
            <svg className="w-4 h-4 animate-bounce" style={{ color: '#d4a84b' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </div>
      </main>
    </div>
  );
}
