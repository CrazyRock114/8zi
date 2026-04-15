'use client';

import { AIMasterPage } from '@/components/ai-master-page';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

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

export default function AIPage() {
  const router = useRouter();
  const [chartData, setChartData] = useState<ChartData | undefined>();
  
  useEffect(() => {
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
  }, []);
  
  return (
    <AIMasterPage 
      onBack={() => router.push('/')}
      chartData={chartData}
    />
  );
}
