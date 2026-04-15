'use client';

import { useState, useEffect } from 'react';
import { SplashScreen } from '@/components/splash-screen';
import { HomePage } from '@/components/home-page';
import { BirthInputPage, type BirthData } from '@/components/birth-input-page';
import { ChartDisplay } from '@/components/chart-display';
import { AIMasterPage } from '@/components/ai-master-page';
import { type BaziChart } from '@/lib/bazi';

type Page = 'splash' | 'home' | 'input' | 'chart' | 'ai';

interface Analysis {
  personality: string;
  strengths: string[];
  weaknesses: string[];
  suitableCareers: string[];
  advice: string;
}

interface SavedChartData {
  id: string;
  name: string;
  yearPillar: string;
  monthPillar: string;
  dayPillar: string;
  hourPillar: string;
  birthDate: string;
  chart: BaziChart;
  analysis: Analysis;
}

export default function Home() {
  const [currentPage, setCurrentPage] = useState<Page>('splash');
  const [isCalculating, setIsCalculating] = useState(false);
  const [savedChart, setSavedChart] = useState<SavedChartData | null>(null);

  const handleSplashComplete = () => {
    setCurrentPage('home');
  };

  const handleStartCalculate = () => {
    setCurrentPage('input');
  };

  const handleViewExisting = () => {
    if (savedChart) {
      setCurrentPage('chart');
    }
  };

  const handleBirthSubmit = async (data: BirthData) => {
    setIsCalculating(true);
    
    try {
      const response = await fetch('/api/bazi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      
      const result = await response.json();
      
      if (result.success) {
        const chartData: SavedChartData = {
          id: Date.now().toString(),
          name: '我的命盘',
          yearPillar: result.data.chart.yearPillar,
          monthPillar: result.data.chart.monthPillar,
          dayPillar: result.data.chart.dayPillar,
          hourPillar: result.data.chart.hourPillar,
          birthDate: `${data.birthDate} ${data.birthHour}:00`,
          chart: result.data.chart,
          analysis: result.data.analysis
        };
        
        // 保存到本地存储
        try {
          localStorage.setItem('savedChart', JSON.stringify(chartData));
        } catch (e) {
          console.log('localStorage not available');
        }
        
        setSavedChart(chartData);
        setCurrentPage('chart');
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('API error:', error);
      // 使用演示数据
      const demoData = createDemoData();
      setSavedChart(demoData);
      setCurrentPage('chart');
    } finally {
      setIsCalculating(false);
    }
  };

  const handleBack = () => {
    setCurrentPage('home');
  };

  const handleUnlockFull = () => {
    alert('功能开发中，敬请期待！');
  };

  const handleShare = () => {
    if (savedChart) {
      const shareText = `我的命盘：${savedChart.yearPillar} · ${savedChart.monthPillar} · ${savedChart.dayPillar} · ${savedChart.hourPillar}`;
      if (navigator.share) {
        navigator.share({
          title: '我的命盘',
          text: shareText
        });
      } else {
        navigator.clipboard?.writeText(shareText);
        alert('已复制到剪贴板');
      }
    }
  };

  // 加载保存的命盘
  useEffect(() => {
    try {
      const saved = localStorage.getItem('savedChart');
      if (saved) {
        setSavedChart(JSON.parse(saved));
      }
    } catch (e) {
      console.log('localStorage not available');
    }
  }, []);

  return (
    <div className="min-h-screen">
      {currentPage === 'splash' && (
        <SplashScreen onComplete={handleSplashComplete} />
      )}
      
      {currentPage === 'home' && (
        <HomePage 
          onStartCalculate={handleStartCalculate}
          onViewExisting={savedChart ? handleViewExisting : () => {}}
          savedChart={savedChart}
        />
      )}
      
      {currentPage === 'input' && (
        <BirthInputPage
          onBack={handleBack}
          onSubmit={handleBirthSubmit}
          isLoading={isCalculating}
        />
      )}
      
      {currentPage === 'chart' && savedChart && (
        <ChartDisplay
          chart={savedChart.chart}
          analysis={savedChart.analysis}
          onBack={handleBack}
          onShare={handleShare}
          onUnlockFull={handleUnlockFull}
        />
      )}
      
      {currentPage === 'ai' && (
        <AIMasterPage
          onBack={handleBack}
          chartData={savedChart ? {
            yearPillar: savedChart.chart.yearPillar,
            monthPillar: savedChart.chart.monthPillar,
            dayPillar: savedChart.chart.dayPillar,
            hourPillar: savedChart.chart.hourPillar,
            fiveElements: savedChart.chart.fiveElements,
            tenGods: savedChart.chart.tenGods.year.concat(savedChart.chart.tenGods.month, savedChart.chart.tenGods.hour).filter(Boolean),
            dayMasterStrength: savedChart.chart.dayMasterStrength,
            mingGong: savedChart.chart.mingGong,
            nayin: savedChart.chart.nayin,
          } : undefined}
        />
      )}
    </div>
  );
}

// 演示数据生成器
function createDemoData(): SavedChartData {
  const demoChart: BaziChart = {
    yearPillar: '乙卯',
    monthPillar: '丁巳',
    dayPillar: '戊辰',
    hourPillar: '壬子',
    yearStem: '乙',
    yearBranch: '卯',
    monthStem: '丁',
    monthBranch: '巳',
    dayStem: '戊',
    dayBranch: '辰',
    hourStem: '壬',
    hourBranch: '子',
    nayin: '霹雳火',
    fiveElements: {
      '木': 3,
      '火': 3,
      '土': 2,
      '金': 1,
      '水': 3
    },
    tenGods: {
      year: ['劫财'],
      month: ['伤官'],
      hour: ['偏印']
    },
    dayMasterStrength: '中和',
    hiddenStems: {
      year: ['乙', '丁', '甲'],
      month: ['丙', '庚', '戊'],
      day: ['戊', '乙', '癸'],
      hour: ['壬', '甲']
    },
    shenshas: ['桃花', '驿马'],
    mingGong: '丙子',
    birthDate: '1995-06-15',
    birthHour: 7,
    gender: '男'
  };

  const demoAnalysis: Analysis = {
    personality: '你性格直爽，有进取心，做事果断，具有领导才能。务实稳重，善于积累和守成，适应能力强。',
    strengths: [
      '木气旺盛，自信心强',
      '有文昌之运，学识渊博',
      '事业心强，有管理能力'
    ],
    weaknesses: [
      '水势偏旺，需注意情绪管理',
      '有时过于固执'
    ],
    suitableCareers: ['教育培训', '企业管理', '金融投资'],
    advice: '你的命局较为平衡，宜保持现状，稳中求进。多与他人合作，注意调理身体。'
  };

  return {
    id: 'demo',
    name: '我的命盘',
    yearPillar: demoChart.yearPillar,
    monthPillar: demoChart.monthPillar,
    dayPillar: demoChart.dayPillar,
    hourPillar: demoChart.hourPillar,
    birthDate: '1995年6月15日',
    chart: demoChart,
    analysis: demoAnalysis
  };
}
