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

export default function Home() {
  const [currentPage, setCurrentPage] = useState<Page>('splash');
  const [isCalculating, setIsCalculating] = useState(false);
  const [chartData, setChartData] = useState<BaziChart | null>(null);
  const [analysisData, setAnalysisData] = useState<Analysis | null>(null);

  const handleSplashComplete = () => {
    setCurrentPage('home');
  };

  const handleStartCalculate = () => {
    setCurrentPage('input');
  };

  const handleViewExisting = () => {
    // 模拟已有命盘数据
    // 实际项目中应该从本地存储或API获取
    if (chartData) {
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
        setChartData(result.data.chart);
        setAnalysisData(result.data.analysis);
        setCurrentPage('chart');
      } else {
        console.error('Calculation failed:', result.error);
        // 演示模式下使用模拟数据
        setChartData(createDemoChart());
        setAnalysisData(createDemoAnalysis());
        setCurrentPage('chart');
      }
    } catch (error) {
      console.error('API error:', error);
      // 使用演示数据
      setChartData(createDemoChart());
      setAnalysisData(createDemoAnalysis());
      setCurrentPage('chart');
    } finally {
      setIsCalculating(false);
    }
  };

  const handleBack = () => {
    setCurrentPage('home');
  };

  const handleUnlockFull = () => {
    // 模拟解锁付费内容
    alert('功能开发中，敬请期待！');
  };

  const handleShare = () => {
    // 模拟分享
    alert('分享功能开发中！');
  };

  return (
    <div className="min-h-screen">
      {currentPage === 'splash' && (
        <SplashScreen onComplete={handleSplashComplete} />
      )}
      
      {currentPage === 'home' && (
        <HomePage 
          onStartCalculate={handleStartCalculate}
          onViewExisting={chartData ? handleViewExisting : () => {}}
        />
      )}
      
      {currentPage === 'input' && (
        <BirthInputPage
          onBack={handleBack}
          onSubmit={handleBirthSubmit}
          isLoading={isCalculating}
        />
      )}
      
      {currentPage === 'chart' && chartData && analysisData && (
        <ChartDisplay
          chart={chartData}
          analysis={analysisData}
          onBack={handleBack}
          onShare={handleShare}
          onUnlockFull={handleUnlockFull}
        />
      )}
      
      {currentPage === 'ai' && (
        <AIMasterPage
          onBack={handleBack}
          chartData={chartData ? {
            yearPillar: chartData.yearPillar,
            monthPillar: chartData.monthPillar,
            dayPillar: chartData.dayPillar,
            hourPillar: chartData.hourPillar,
            fiveElements: chartData.fiveElements,
            tenGods: chartData.tenGods.year.concat(chartData.tenGods.month, chartData.tenGods.hour).filter(Boolean),
            dayMasterStrength: chartData.dayMasterStrength,
            mingGong: chartData.mingGong,
            nayin: chartData.nayin,
          } : undefined}
        />
      )}
    </div>
  );
}

// 演示数据生成器
function createDemoChart(): BaziChart {
  return {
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
    mingGong: '丙子'
  };
}

function createDemoAnalysis(): Analysis {
  return {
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
}
