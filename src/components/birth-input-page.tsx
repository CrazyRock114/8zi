'use client';

import { useState } from 'react';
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
    <div 
      className="min-h-screen relative overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #faf6f0 0%, #f5ede3 100%)'
      }}
    >
      {/* 背景装饰 */}
      <div className="absolute inset-0 opacity-30">
        <div 
          className="absolute top-0 left-1/4 w-[400px] h-[400px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(184, 134, 11, 0.15) 0%, transparent 70%)' }}
        />
        <div 
          className="absolute bottom-0 right-1/4 w-[300px] h-[300px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(155, 35, 53, 0.1) 0%, transparent 70%)' }}
        />
      </div>

      {/* 顶部导航 */}
      <header className="relative z-10 flex items-center p-6">
        <button 
          onClick={onBack} 
          className="p-2 rounded-full transition-all hover:bg-black/5"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="#5a4a3a">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex-1 text-center">
          <h1 className="text-lg font-medium" style={{ color: '#3d3429' }}>生辰录入</h1>
        </div>
        <div className="w-10" />
      </header>

      {/* 进度指示 */}
      <div className="relative z-10 px-6 mb-8">
        <div className="flex items-center justify-center gap-2">
          {[
            { num: 1, label: '性别' },
            { num: 2, label: '日期' },
            { num: 3, label: '时辰' }
          ].map((item, idx) => (
            <div key={item.num} className="flex items-center">
              <div 
                className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all"
                style={{
                  background: step >= item.num 
                    ? 'linear-gradient(135deg, #9b2335 0%, #c41e3a 100%)' 
                    : 'rgba(184, 134, 11, 0.1)',
                  color: step >= item.num ? '#fff' : '#7a6f5d'
                }}
              >
                {item.num}
              </div>
              {idx < 2 && (
                <div 
                  className="w-12 h-0.5 mx-1"
                  style={{
                    background: step > item.num ? '#9b2335' : 'rgba(184, 134, 11, 0.15)'
                  }}
                />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-center gap-8 mt-2">
          <span className="text-xs" style={{ color: step >= 1 ? '#9b2335' : '#a89f8a' }}>性别</span>
          <span className="text-xs" style={{ color: step >= 2 ? '#9b2335' : '#a89f8a' }}>日期</span>
          <span className="text-xs" style={{ color: step >= 3 ? '#9b2335' : '#a89f8a' }}>时辰</span>
        </div>
      </div>

      {/* 表单内容 */}
      <main className="relative z-10 px-6 space-y-6">
        {/* 引导语 */}
        <div className="text-center mb-8">
          <p className="text-sm" style={{ color: '#7a6f5d' }}>
            {step === 1 && '在命运的起点，我们相遇'}
            {step === 2 && '时光流转，命运交织'}
            {step === 3 && '开启命运之门'}
          </p>
        </div>

        {/* 性别选择 */}
        {step === 1 && (
          <div className="space-y-6 animate-fade-in-up">
            <div 
              className="rounded-2xl p-6"
              style={{
                background: 'rgba(255, 255, 255, 0.9)',
                border: '1px solid rgba(184, 134, 11, 0.15)',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)'
              }}
            >
              <label className="text-sm mb-4 block" style={{ color: '#7a6f5d' }}>您的性别</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => { setGender('男'); setStep(2); }}
                  className={`p-5 rounded-xl border-2 transition-all ${
                    gender === '男' 
                      ? 'border-[#9b2335] bg-[#9b2335]/5' 
                      : 'border-[rgba(184,134,11,0.2)] hover:border-[rgba(184,134,11,0.4)]'
                  }`}
                >
                  <div className="text-4xl mb-2">♂</div>
                  <div className="font-medium" style={{ color: gender === '男' ? '#9b2335' : '#5a4a3a' }}>男</div>
                  <div className="text-xs mt-1" style={{ color: '#a89f8a' }}>乾道成男</div>
                </button>
                <button
                  onClick={() => { setGender('女'); setStep(2); }}
                  className={`p-5 rounded-xl border-2 transition-all ${
                    gender === '女' 
                      ? 'border-[#9b2335] bg-[#9b2335]/5' 
                      : 'border-[rgba(184,134,11,0.2)] hover:border-[rgba(184,134,11,0.4)]'
                  }`}
                >
                  <div className="text-4xl mb-2">♀</div>
                  <div className="font-medium" style={{ color: gender === '女' ? '#9b2335' : '#5a4a3a' }}>女</div>
                  <div className="text-xs mt-1" style={{ color: '#a89f8a' }}>坤道成女</div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 出生日期 */}
        {step === 2 && (
          <div className="space-y-6 animate-fade-in-up">
            <div 
              className="rounded-2xl p-6"
              style={{
                background: 'rgba(255, 255, 255, 0.9)',
                border: '1px solid rgba(184, 134, 11, 0.15)',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)'
              }}
            >
              <label className="text-sm mb-4 block" style={{ color: '#7a6f5d' }}>出生日期</label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full rounded-xl p-4 text-base focus:outline-none"
                style={{ 
                  background: 'rgba(184, 134, 11, 0.05)',
                  border: '1px solid rgba(184, 134, 11, 0.2)',
                  color: '#3d3429'
                }}
                max={new Date().toISOString().split('T')[0]}
              />
              <p className="text-xs mt-3" style={{ color: '#a89f8a' }}>请选择公历出生日期</p>
            </div>

            <button
              onClick={() => birthDate && setStep(3)}
              disabled={!birthDate}
              className="w-full py-4 rounded-xl transition-all disabled:opacity-50"
              style={{
                background: birthDate ? 'rgba(184, 134, 11, 0.1)' : 'rgba(184, 134, 11, 0.05)',
                color: birthDate ? '#8a6508' : '#a89f8a',
                border: '1px solid rgba(184, 134, 11, 0.2)'
              }}
            >
              下一步
            </button>
          </div>
        )}

        {/* 出生时辰 */}
        {step === 3 && (
          <div className="space-y-6 animate-fade-in-up">
            <div 
              className="rounded-2xl p-6"
              style={{
                background: 'rgba(255, 255, 255, 0.9)',
                border: '1px solid rgba(184, 134, 11, 0.15)',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)'
              }}
            >
              <label className="text-sm mb-4 block" style={{ color: '#7a6f5d' }}>出生时辰</label>
              <div className="grid grid-cols-3 gap-3">
                {HOUR_BRANCHES.map((branch) => {
                  const hourRange = HOUR_RANGE[branch];
                  const isSelected = birthHour === hourRange[0];
                  return (
                    <button
                      key={branch}
                      onClick={() => setBirthHour(hourRange[0])}
                      className={`p-3 rounded-xl border-2 transition-all text-center ${
                        isSelected
                          ? 'border-[#9b2335] bg-[#9b2335]/5'
                          : 'border-[rgba(184,134,11,0.15)] hover:border-[rgba(184,134,11,0.3)]'
                      }`}
                    >
                      <div 
                        className="font-medium"
                        style={{ color: isSelected ? '#9b2335' : '#5a4a3a' }}
                      >
                        {branch}时
                      </div>
                      <div className="text-xs mt-1" style={{ color: '#a89f8a' }}>
                        {hourRange[0].toString().padStart(2, '0')}:00
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 时辰说明 */}
              <div 
                className="rounded-xl p-4 mt-4"
                style={{ background: 'rgba(184, 134, 11, 0.05)' }}
              >
                <p className="text-xs mb-2 flex items-center gap-2" style={{ color: '#7a6f5d' }}>
                  <span>💡</span> 时辰对应参考
                </p>
                <div className="grid grid-cols-4 gap-2 text-xs" style={{ color: '#a89f8a' }}>
                  <div>子 23-01</div>
                  <div>丑 01-03</div>
                  <div>寅 03-05</div>
                  <div>卯 05-07</div>
                  <div>辰 07-09</div>
                  <div>巳 09-11</div>
                  <div>午 11-13</div>
                  <div>未 13-15</div>
                  <div>申 15-17</div>
                  <div>酉 17-19</div>
                  <div>戌 19-21</div>
                  <div>亥 21-23</div>
                </div>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={!isValid || isLoading}
              className={`w-full py-4 rounded-xl font-medium transition-all ${
                isValid && !isLoading
                  ? 'cinnabar-glow text-white'
                  : ''
              }`}
              style={!isValid || isLoading ? { background: 'rgba(184, 134, 11, 0.1)', color: '#a89f8a' } : {}}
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
            <p className="text-center text-sm" style={{ color: '#a89f8a' }}>
              不确定时辰？{' '}
              <button 
                className="underline" 
                style={{ color: '#9b2335' }}
                onClick={() => setBirthHour(7)}
              >
                试试时辰校正
              </button>
            </p>
          </div>
        )}
      </main>

      {/* 底部装饰 */}
      <div 
        className="absolute bottom-0 left-0 right-0 h-32"
        style={{ background: 'linear-gradient(to top, #faf6f0, transparent)' }}
      />
    </div>
  );
}
