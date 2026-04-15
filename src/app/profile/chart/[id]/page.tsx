'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { isSupabaseConfigured, getSupabaseClient, mockCharts } from '@/lib/supabase';
import { BaziChart, SHENSHA } from '@/lib/bazi';
import { MASTERS, MASTER_IMAGES, LEVEL_CONFIG } from '@/lib/ai-master';
import MasterDialog from '@/components/master-dialog';
import { Master } from '@/lib/ai-master';

interface UserChart {
  id: number;
  name: string;
  year_pillar: string;
  month_pillar: string;
  day_pillar: string;
  hour_pillar: string;
  birth_date: string;
  birth_hour: number;
  gender: string;
  is_default: boolean;
  created_at: string;
}

const fiveElements = ['木', '火', '土', '金', '水'];

// 五行emoji配置
const elementEmoji: Record<string, string> = {
  '木': '🌲',
  '火': '🔥',
  '土': '🏔️',
  '金': '🪙',
  '水': '💧',
};

// 五行颜色配置
const elementColors: Record<string, string> = {
  '木': '#22c55e',
  '火': '#ef4444',
  '土': '#a16207',
  '金': '#eab308',
  '水': '#3b82f6',
};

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

export default function ChartDetailPage() {
  const params = useParams();
  const [chart, setChart] = useState<UserChart | null>(null);
  const [loading, setLoading] = useState(true);
  const [baziData, setBaziData] = useState<BaziChart | null>(null);
  const [selectedShensha, setSelectedShensha] = useState<string | null>(null);
  const [selectedMaster, setSelectedMaster] = useState<Master | null>(null);

  const chartId = params?.id ? parseInt(params.id as string) : null;

  useEffect(() => {
    loadChart();
  }, [chartId]);

  const loadChart = async () => {
    if (!chartId) {
      setLoading(false);
      return;
    }

    try {
      if (isSupabaseConfigured) {
        const { data } = await getSupabaseClient()
          .from('user_charts')
          .select('*')
          .eq('id', chartId)
          .single();
        if (data) {
          setChart(data);
          calculateBazi(data.birth_date, data.birth_hour || 12, data.gender || '男');
        }
      } else {
        const mockChart = mockCharts.find(c => c.id === chartId);
        if (mockChart) {
          setChart(mockChart);
          calculateBazi(mockChart.birth_date, mockChart.birth_hour || 12, mockChart.gender || '男');
        }
      }
    } catch (err) {
      console.error('Error loading chart:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateBazi = async (birthDate: string, birthHour: number, gender: string) => {
    try {
      const response = await fetch('/api/bazi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          birthDate,
          birthHour,
          gender,
        }),
      });
      const result = await response.json();
      if (result.success) {
        setBaziData(result.data.chart);
      }
    } catch (err) {
      console.error('Error calculating bazi:', err);
    }
  };

  // 渲染雷达图
  const renderRadarChart = () => {
    if (!baziData?.fiveElements) return null;

    const size = 180;
    const center = size / 2;
    const maxRadius = 70;
    const labelRadius = 90;
    const levels = 4;

    // 计算每个点的位置（五角星布局：木1火2土3金4水5）
    const getPoint = (index: number, value: number) => {
      const angle = (index * 72 - 90) * Math.PI / 180;
      const radius = (value / 8) * maxRadius;
      return {
        x: center + radius * Math.cos(angle),
        y: center + radius * Math.sin(angle),
      };
    };

    // 获取标签位置
    const getLabelPoint = (index: number) => {
      const angle = (index * 72 - 90) * Math.PI / 180;
      return {
        x: center + labelRadius * Math.cos(angle),
        y: center + labelRadius * Math.sin(angle),
      };
    };

    // 生成网格线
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
          stroke="rgba(184, 134, 11, 0.1)"
          strokeWidth="1"
        />
      );
    }

    // 生成轴线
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
          stroke="rgba(184, 134, 11, 0.15)"
          strokeWidth="1"
        />
      );
    }

    // 生成数据区域
    const dataPoints = fiveElements.map((el, i) => {
      const value = baziData.fiveElements[el] || 0;
      return getPoint(i, value);
    });
    const dataPath = dataPoints.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ') + ' Z';

    // 生成数据点
    const dataPointElements = dataPoints.map((p, i) => (
      <circle
        key={`point-${i}`}
        cx={p.x}
        cy={p.y}
        r="4"
        fill={elementColors[fiveElements[i]]}
        stroke="white"
        strokeWidth="2"
      />
    ));

    // 生成标签
    const labels = fiveElements.map((el, i) => {
      const point = getLabelPoint(i);
      const value = baziData.fiveElements[el] || 0;
      return (
        <g key={`label-${i}`}>
          <text
            x={point.x}
            y={point.y - 8}
            textAnchor="middle"
            className="text-xs"
            fill={elementColors[el]}
            fontWeight="600"
          >
            {value}
          </text>
          <text
            x={point.x}
            y={point.y + 8}
            textAnchor="middle"
            className="text-xs"
            fill="#7a6f5d"
          >
            {elementEmoji[el]}{el}
          </text>
        </g>
      );
    });

    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="mx-auto">
        {gridLines}
        {axisLines}
        <path
          d={dataPath}
          fill="rgba(184, 134, 11, 0.15)"
          stroke="#b8860b"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {dataPointElements}
        {labels}
      </svg>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center min-container">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm" style={{ color: '#7a6f5d' }}>命盘解读中...</p>
        </div>
      </div>
    );
  }

  if (!chart) {
    return (
      <div className="min-h-screen flex items-center justify-center min-container">
        <div className="min-section p-6 text-center mx-4">
          <div className="text-4xl mb-3">🔍</div>
          <p className="text-sm mb-4" style={{ color: '#7a6f5d' }}>未找到该命盘</p>
          <Link href="/profile" className="text-sm" style={{ color: '#9f1239' }}>
            返回我的
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen min-container pb-6">
      {/* 顶部背景 */}
      <div className="relative">
        <div className="h-16 bg-gradient-to-b from-rose-100/50 to-transparent" />
        <div className="absolute top-0 left-0 right-0 h-12 opacity-30"
          style={{ background: 'radial-gradient(ellipse at center top, rgba(253, 186, 116, 0.4) 0%, transparent 70%)' }} />
      </div>

      {/* 页面标题 */}
      <div className="px-4 -mt-10 mb-4">
        <div className="flex items-center justify-between mb-3">
          <Link href="/profile" className="p-2 rounded-xl" style={{ background: 'rgba(255,255,255,0.8)' }}>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="#5a4a3a">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-base font-medium" style={{ color: '#3d3429' }}>{chart.name}</h1>
          <Link href={`/profile/edit/${chart.id}`} className="p-2 rounded-xl" style={{ background: 'rgba(255,255,255,0.8)' }}>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="#7a6f5d">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </Link>
        </div>
        {/* 出生信息 */}
        <div className="flex items-center justify-center gap-3 text-sm" style={{ color: '#7a6f5d' }}>
          <span>📅 {chart.birth_date}</span>
          <span>🕐 {chart.birth_hour?.toString().padStart(2, '0')}:00</span>
          <span>⚧ {chart.gender}</span>
        </div>
      </div>

      {/* 四柱展示 */}
      <div className="min-section">
        <h2 className="text-sm font-medium mb-4" style={{ color: '#3d3429' }}>四柱八字</h2>
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: '年柱', value: chart.year_pillar },
            { label: '月柱', value: chart.month_pillar },
            { label: '日柱', value: chart.day_pillar },
            { label: '时柱', value: chart.hour_pillar },
          ].map((pillar) => (
            <div key={pillar.label} className="text-center p-3 rounded-xl" style={{ background: 'rgba(155, 35, 53, 0.04)' }}>
              <div className="text-xs mb-1" style={{ color: '#7a6f5d' }}>{pillar.label}</div>
              <div className="text-lg font-medium" style={{ color: '#9f1239' }}>{pillar.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 五行分布 - 雷达图 */}
      {baziData?.fiveElements && (
        <div className="min-section">
          <h2 className="text-sm font-medium mb-3" style={{ color: '#3d3429' }}>五行分布</h2>
          <div className="flex items-center justify-center py-2">
            {renderRadarChart()}
          </div>
          <p className="text-xs text-center mt-2" style={{ color: '#a89f8a' }}>
            五行分布雷达图 · 木火土金水
          </p>
        </div>
      )}

      {/* 命局分析 */}
      {baziData && (
        <div className="min-section">
          <h2 className="text-sm font-medium mb-3" style={{ color: '#3d3429' }}>命局分析</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl text-center" style={{ background: 'rgba(155, 35, 53, 0.04)' }}>
              <div className="text-xs mb-1" style={{ color: '#7a6f5d' }}>日主强弱</div>
              <div className="text-sm font-medium" style={{ color: '#9f1239' }}>{baziData.dayMasterStrength}</div>
            </div>
            <div className="p-3 rounded-xl text-center" style={{ background: 'rgba(184, 134, 11, 0.04)' }}>
              <div className="text-xs mb-1" style={{ color: '#7a6f5d' }}>命宫</div>
              <div className="text-sm font-medium" style={{ color: '#b8860b' }}>{baziData.mingGong}</div>
            </div>
          </div>
          <p className="text-xs text-center mt-3" style={{ color: '#a89f8a' }}>
            日主{baziData.dayStem}{baziData.dayBranch}，纳音{baziData.nayin}
          </p>
        </div>
      )}

      {/* 命带神煞 */}
      {baziData?.shenshas && baziData.shenshas.length > 0 && (
        <div className="min-section">
          <h2 className="text-sm font-medium mb-3" style={{ color: '#3d3429' }}>命带神煞</h2>
          <div className="flex flex-wrap gap-2">
            {baziData.shenshas.map((shensha, index) => (
              <button
                key={index}
                onClick={() => setSelectedShensha(selectedShensha === shensha ? null : shensha)}
                className="px-3 py-2 rounded-full text-sm transition-all flex items-center gap-2"
                style={{
                  background: selectedShensha === shensha 
                    ? 'rgba(155, 35, 53, 0.08)' 
                    : 'rgba(184, 134, 11, 0.06)',
                  border: selectedShensha === shensha 
                    ? '1px solid rgba(155, 35, 53, 0.2)' 
                    : '1px solid rgba(184, 134, 11, 0.08)',
                  color: selectedShensha === shensha ? '#9f1239' : '#7a6f5d',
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
            <div className="mt-3 p-3 rounded-xl" style={{ background: 'rgba(155, 35, 53, 0.04)' }}>
              <div className="flex items-start gap-2">
                <span className="text-base">💡</span>
                <div>
                  <div className="text-sm font-medium mb-1" style={{ color: '#9f1239' }}>{selectedShensha}</div>
                  <p className="text-xs leading-relaxed" style={{ color: '#3d3429' }}>
                    {shenshaDescriptions[selectedShensha]}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* AI解读引导 - 命理师选择 */}
      <div className="min-section">
        <div className="text-center mb-4">
          <h2 className="text-base font-medium mb-1" style={{ color: '#3d3429' }}>选择命理师深入解读</h2>
          <p className="text-sm" style={{ color: '#7a6f5d' }}>让专业的AI命理师为你指点迷津</p>
        </div>

        {/* 免费命理师 */}
        <div className="mb-3">
          <div className="text-xs mb-2" style={{ color: '#7a6f5d' }}>免费体验</div>
          <div className="grid grid-cols-1 gap-2">
            <button 
              onClick={() => setSelectedMaster(MASTERS.find(m => m.id === 'ziping')!)}
              className="p-3 rounded-xl transition-all flex items-center gap-3 text-left w-full"
              style={{ background: 'rgba(155, 35, 53, 0.06)' }}
            >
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
                  <span className="text-sm font-medium" style={{ color: '#3d3429' }}>子平居士</span>
                  <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(122, 111, 93, 0.1)', color: '#7a6f5d' }}>免费</span>
                </div>
                <div className="text-xs mt-0.5" style={{ color: '#7a6f5d' }}>格局判断、用神取用、命局分析</div>
              </div>
              <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="#7a6f5d">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* 银卡命理师 */}
        <div className="mb-3">
          <div className="text-xs mb-2" style={{ color: '#7a6f5d' }}>银卡会员</div>
          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={() => setSelectedMaster(MASTERS.find(m => m.id === 'lingxi')!)}
              className="p-3 rounded-xl transition-all text-center"
              style={{ background: 'rgba(184, 134, 11, 0.06)' }}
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
              <div className="text-sm font-medium" style={{ color: '#3d3429' }}>灵犀真人</div>
              <div className="text-xs mt-0.5" style={{ color: '#7a6f5d' }}>日常咨询、情感分析</div>
            </button>
            <button 
              onClick={() => setSelectedMaster(MASTERS.find(m => m.id === 'yuxi')!)}
              className="p-3 rounded-xl transition-all text-center"
              style={{ background: 'rgba(184, 134, 11, 0.06)' }}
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
              <div className="text-sm font-medium" style={{ color: '#3d3429' }}>玉兮仙子</div>
              <div className="text-xs mt-0.5" style={{ color: '#7a6f5d' }}>姻缘测算、桃花运势</div>
            </button>
          </div>
        </div>

        {/* 金卡/SVIP命理师 */}
        <div>
          <div className="text-xs mb-2" style={{ color: '#7a6f5d' }}>高级会员</div>
          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={() => setSelectedMaster(MASTERS.find(m => m.id === 'xuanji')!)}
              className="p-3 rounded-xl transition-all text-center"
              style={{ background: 'rgba(155, 35, 53, 0.06)' }}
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
              <div className="text-sm font-medium" style={{ color: '#3d3429' }}>玄机散人</div>
              <div className="text-xs mt-0.5" style={{ color: '#7a6f5d' }}>事业决策</div>
              <span className="text-xs px-2 py-0.5 rounded-full mt-1 inline-block" style={{ background: 'rgba(184, 134, 11, 0.15)', color: '#b8860b' }}>金卡</span>
            </button>
            <button 
              onClick={() => setSelectedMaster(MASTERS.find(m => m.id === 'xingchen')!)}
              className="p-3 rounded-xl transition-all text-center"
              style={{ background: 'rgba(155, 35, 53, 0.06)' }}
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
              <div className="text-sm font-medium" style={{ color: '#3d3429' }}>星辰圣女</div>
              <div className="text-xs mt-0.5" style={{ color: '#7a6f5d' }}>命运启示</div>
              <span className="text-xs px-2 py-0.5 rounded-full mt-1 inline-block" style={{ background: 'rgba(155, 35, 53, 0.15)', color: '#9f1239' }}>SVIP</span>
            </button>
          </div>
        </div>

        <p className="text-xs text-center mt-4" style={{ color: '#a89f8a' }}>
          点击命理师头像，了解详情并开始对话
        </p>
      </div>

      {/* 命理师详情弹窗 */}
      {selectedMaster && (
        <MasterDialog 
          master={selectedMaster} 
          chartId={chart.id}
          onClose={() => setSelectedMaster(null)} 
        />
      )}

      {/* 返回按钮 */}
      <div className="px-4">
        <Link 
          href="/profile"
          className="block w-full py-3 text-center rounded-xl text-sm"
          style={{ background: 'rgba(122, 111, 93, 0.08)', color: '#7a6f5d' }}
        >
          返回我的
        </Link>
      </div>
    </div>
  );
}
