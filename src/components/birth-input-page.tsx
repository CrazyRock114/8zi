'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { HOUR_BRANCHES, HOUR_RANGE, type BaziChart } from '@/lib/bazi';

interface BirthInputPageProps {
  onBack: () => void;
  onSubmit: (data: BirthData) => void;
  isLoading?: boolean;
}

export interface BirthData {
  birthDate: string;
  birthHour: number;
  gender: '男' | '女';
  location?: string;
}

export function BirthInputPage({ onBack, onSubmit, isLoading }: BirthInputPageProps) {
  const [birthDate, setBirthDate] = useState('');
  const [birthHour, setBirthHour] = useState<number | null>(null);
  const [gender, setGender] = useState<'男' | '女' | null>(null);
  const [step, setStep] = useState(1);

  const handleSubmit = () => {
    if (birthDate && birthHour !== null && gender) {
      onSubmit({ birthDate, birthHour, gender });
    }
  };

  const isValid = birthDate && birthHour !== null && gender;

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#e8e0d0] relative overflow-hidden">
      {/* 背景装饰 */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#d4af37]/[0.03] rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-[#c41e3a]/[0.03] rounded-full blur-[100px]" />
      </div>

      {/* 顶部导航 */}
      <header className="relative z-10 flex items-center p-6">
        <button onClick={onBack} className="text-[#a89f8a] hover:text-[#d4af37] transition-colors">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex-1 text-center">
          <h1 className="text-lg font-medium">生辰录入</h1>
        </div>
        <div className="w-6" />
      </header>

      {/* 进度指示 */}
      <div className="relative z-10 px-6 mb-8">
        <div className="flex items-center justify-center gap-2">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${step >= 1 ? 'bg-[#d4af37] text-[#0a0a0f]' : 'bg-[#1a1a2e] text-[#a89f8a]'}`}>1</div>
          <div className={`w-12 h-0.5 ${step >= 2 ? 'bg-[#d4af37]' : 'bg-[#1a1a2e]'}`} />
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${step >= 2 ? 'bg-[#d4af37] text-[#0a0a0f]' : 'bg-[#1a1a2e] text-[#a89f8a]'}`}>2</div>
          <div className={`w-12 h-0.5 ${step >= 3 ? 'bg-[#d4af37]' : 'bg-[#1a1a2e]'}`} />
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${step >= 3 ? 'bg-[#d4af37] text-[#0a0a0f]' : 'bg-[#1a1a2e] text-[#a89f8a]'}`}>3</div>
        </div>
      </div>

      {/* 表单内容 */}
      <main className="relative z-10 px-6 space-y-6">
        {/* 引导语 */}
        <div className="text-center mb-8">
          <p className="text-[#a89f8a] text-sm">
            {step === 1 && '在命运的起点，我们相遇'}
            {step === 2 && '时光流转，命运交织'}
            {step === 3 && '开启命运之门'}
          </p>
        </div>

        {/* 性别选择 */}
        {step === 1 && (
          <div className="space-y-6 animate-fade-in-up">
            <div className="glass-mystic rounded-2xl p-6 space-y-4">
              <label className="text-sm text-[#a89f8a]">您的性别</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => { setGender('男'); setStep(2); }}
                  className={`p-4 rounded-xl border transition-all ${
                    gender === '男' 
                      ? 'border-[#d4af37] bg-[#d4af37]/10 text-[#d4af37]' 
                      : 'border-[#d4af37]/20 hover:border-[#d4af37]/40'
                  }`}
                >
                  <div className="text-3xl mb-2">♂</div>
                  <div className="font-medium">男</div>
                </button>
                <button
                  onClick={() => { setGender('女'); setStep(2); }}
                  className={`p-4 rounded-xl border transition-all ${
                    gender === '女' 
                      ? 'border-[#d4af37] bg-[#d4af37]/10 text-[#d4af37]' 
                      : 'border-[#d4af37]/20 hover:border-[#d4af37]/40'
                  }`}
                >
                  <div className="text-3xl mb-2">♀</div>
                  <div className="font-medium">女</div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 出生日期 */}
        {step === 2 && (
          <div className="space-y-6 animate-fade-in-up">
            <div className="glass-mystic rounded-2xl p-6 space-y-4">
              <label className="text-sm text-[#a89f8a]">出生日期</label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full bg-[#0a0a0f]/50 border border-[#d4af37]/20 rounded-xl p-4 text-[#e8e0d0] focus:outline-none focus:border-[#d4af37]"
                max={new Date().toISOString().split('T')[0]}
              />
              <p className="text-xs text-[#a89f8a]">请选择公历出生日期</p>
            </div>

            <button
              onClick={() => birthDate && setStep(3)}
              disabled={!birthDate}
              className="w-full py-4 bg-[#d4af37]/10 text-[#d4af37] rounded-xl hover:bg-[#d4af37]/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              下一步
            </button>
          </div>
        )}

        {/* 出生时辰 */}
        {step === 3 && (
          <div className="space-y-6 animate-fade-in-up">
            <div className="glass-mystic rounded-2xl p-6 space-y-4">
              <label className="text-sm text-[#a89f8a]">出生时辰</label>
              <div className="grid grid-cols-3 gap-3">
                {HOUR_BRANCHES.map((branch, index) => {
                  const hourRange = HOUR_RANGE[branch];
                  return (
                    <button
                      key={branch}
                      onClick={() => setBirthHour(hourRange[0])}
                      className={`p-3 rounded-xl border transition-all text-center ${
                        birthHour === hourRange[0]
                          ? 'border-[#d4af37] bg-[#d4af37]/10 text-[#d4af37]'
                          : 'border-[#d4af37]/20 hover:border-[#d4af37]/40'
                      }`}
                    >
                      <div className="font-medium">{branch}时</div>
                      <div className="text-xs text-[#a89f8a] mt-1">
                        {hourRange[0]}:00
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 时辰说明 */}
              <div className="bg-[#0a0a0f]/30 rounded-xl p-4 mt-4">
                <p className="text-xs text-[#a89f8a] mb-2">💡 时辰对应参考</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>子时 23:00-01:00</div>
                  <div>丑时 01:00-03:00</div>
                  <div>寅时 03:00-05:00</div>
                  <div>卯时 05:00-07:00</div>
                  <div>辰时 07:00-09:00</div>
                  <div>巳时 09:00-11:00</div>
                  <div>午时 11:00-13:00</div>
                  <div>未时 13:00-15:00</div>
                  <div>申时 15:00-17:00</div>
                  <div>酉时 17:00-19:00</div>
                  <div>戌时 19:00-21:00</div>
                  <div>亥时 21:00-23:00</div>
                </div>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={!isValid || isLoading}
              className={`w-full py-4 rounded-xl font-medium transition-all ${
                isValid && !isLoading
                  ? 'cinnabar-glow text-white'
                  : 'bg-[#1a1a2e] text-[#a89f8a] cursor-not-allowed'
              }`}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  命盘推演中...
                </span>
              ) : (
                '✧ 开始解读命运 ✧'
              )}
            </button>

            {/* 不确定时辰提示 */}
            <p className="text-center text-sm text-[#a89f8a]">
              不确定时辰？{' '}
              <button className="text-[#d4af37] hover:underline">试试时辰校正</button>
            </p>
          </div>
        )}
      </main>

      {/* 底部装饰 */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0a0a0f] to-transparent" />
    </div>
  );
}
