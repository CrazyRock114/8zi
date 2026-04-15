'use client';

import { AIMasterPage } from '@/components/ai-master-page';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect, Suspense } from 'react';

interface ChartData {
  yearPillar: string;
  monthPillar: string;
  dayPillar: string;
  hourPillar: string;
  fiveElements: Record<string, number>;
  tenGods: string[];
  dayMasterStrength: string;
  mingGong: string;
  nayin: string;
}

function AIPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [chartData, setChartData] = useState<ChartData | undefined>();
  const [preSelectedMaster, setPreSelectedMaster] = useState<string | undefined>();
  const [preSelectedChartId, setPreSelectedChartId] = useState<string | undefined>();

  useEffect(() => {
    // 从URL参数获取预选的命理师和命盘
    const master = searchParams.get('master');
    const chartId = searchParams.get('chartId');
    
    if (master) {
      setPreSelectedMaster(master);
    }
    if (chartId) {
      setPreSelectedChartId(chartId);
      
      // 尝试从localStorage获取命盘数据
      try {
        const saved = localStorage.getItem('savedChart');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.chart) {
            const data: ChartData = {
              yearPillar: parsed.chart.yearPillar,
              monthPillar: parsed.chart.monthPillar,
              dayPillar: parsed.chart.dayPillar,
              hourPillar: parsed.chart.hourPillar,
              fiveElements: parsed.chart.fiveElements,
              tenGods: [
                ...(parsed.chart.tenGods?.year || []),
                ...(parsed.chart.tenGods?.month || []),
                ...(parsed.chart.tenGods?.hour || [])
              ].filter(Boolean),
              dayMasterStrength: parsed.chart.dayMasterStrength,
              mingGong: parsed.chart.mingGong,
              nayin: parsed.chart.nayin
            };
            setChartData(data);
          }
        }
      } catch (e) {
        console.log('localStorage not available or parse error');
      }
      
      // 如果有chartId，也尝试从API获取
      fetchChartData(chartId);
    } else {
      // 从localStorage获取命盘数据
      try {
        const saved = localStorage.getItem('savedChart');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.chart) {
            const data: ChartData = {
              yearPillar: parsed.chart.yearPillar,
              monthPillar: parsed.chart.monthPillar,
              dayPillar: parsed.chart.dayPillar,
              hourPillar: parsed.chart.hourPillar,
              fiveElements: parsed.chart.fiveElements,
              tenGods: [
                ...(parsed.chart.tenGods?.year || []),
                ...(parsed.chart.tenGods?.month || []),
                ...(parsed.chart.tenGods?.hour || [])
              ].filter(Boolean),
              dayMasterStrength: parsed.chart.dayMasterStrength,
              mingGong: parsed.chart.mingGong,
              nayin: parsed.chart.nayin
            };
            setChartData(data);
          }
        }
      } catch (e) {
        console.log('localStorage not available or parse error');
      }
    }
  }, [searchParams]);

  const fetchChartData = async (chartId: string) => {
    try {
      const response = await fetch(`/api/bazi/by-id?id=${chartId}`);
      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data) {
          setChartData(result.data);
          // 同时保存到localStorage供后续使用
          localStorage.setItem('savedChart', JSON.stringify({ chart: result.data }));
        }
      }
    } catch (e) {
      console.error('Error fetching chart data:', e);
    }
  };

  return (
    <AIMasterPage 
      onBack={() => router.push('/')}
      chartData={chartData}
      preSelectedMaster={preSelectedMaster}
    />
  );
}

export default function AIPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <AIPageContent />
    </Suspense>
  );
}
