'use client';

import { useRouter } from 'next/navigation';
import { Master, MASTER_IMAGES, LEVEL_CONFIG } from '@/lib/ai-master';

interface MasterDialogProps {
  master: Master;
  chartId?: number;
  onClose: () => void;
}

export default function MasterDialog({ master, chartId, onClose }: MasterDialogProps) {
  const router = useRouter();
  const levelConfig = LEVEL_CONFIG[master.level] || LEVEL_CONFIG['免费'];
  const imageUrl = MASTER_IMAGES[master.id]?.fantasy || '/default-avatar.png';

  const handleSelect = () => {
    const params = new URLSearchParams();
    params.set('master', master.id);
    if (chartId) {
      params.set('chartId', chartId.toString());
    }
    router.push(`/ai?${params.toString()}`);
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      {/* 遮罩层 */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        style={{ animation: 'fadeIn 0.2s ease-out' }}
      />
      
      {/* 弹窗内容 */}
      <div 
        className="relative w-full max-w-md mx-4 rounded-t-3xl sm:rounded-2xl overflow-hidden"
        style={{ 
          background: 'linear-gradient(180deg, #fdf8f5 0%, #faf6f0 100%)',
          animation: 'slideUp 0.3s ease-out'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 顶部装饰 */}
        <div 
          className="h-2 w-full"
          style={{ background: 'linear-gradient(90deg, #9f1239, #b8860b, #9f1239)' }}
        />

        {/* 关闭按钮 */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center z-10"
          style={{ background: 'rgba(122, 111, 93, 0.1)' }}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="#7a6f5d">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* 头像区域 */}
        <div className="relative px-6 pt-6 pb-4">
          <div className="flex items-center gap-4">
            {/* 头像 */}
            <div 
              className="relative w-24 h-24 rounded-2xl overflow-hidden flex-shrink-0"
              style={{ boxShadow: '0 8px 24px rgba(155, 35, 53, 0.2)' }}
            >
              <img
                src={imageUrl}
                alt={master.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/default-avatar.png';
                }}
              />
              {/* 等级标识 */}
              <div 
                className="absolute -bottom-1 -right-1 px-2 py-0.5 rounded-full text-xs font-medium"
                style={{ 
                  background: levelConfig.color,
                  color: 'white',
                  fontSize: '10px'
                }}
              >
                {levelConfig.label}
              </div>
            </div>

            {/* 名称和信息 */}
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-medium mb-1" style={{ color: '#3d3429' }}>
                {master.name}
              </h2>
              <p className="text-sm mb-2" style={{ color: '#7a6f5d' }}>
                {master.title}
              </p>
              <div className="flex flex-wrap gap-1">
                {master.expertise.slice(0, 3).map((exp, i) => (
                  <span 
                    key={i}
                    className="px-2 py-0.5 rounded-full text-xs"
                    style={{ 
                      background: 'rgba(184, 134, 11, 0.08)',
                      color: '#b8860b'
                    }}
                  >
                    {exp}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 简介 */}
        <div className="px-6 pb-4">
          <p className="text-sm leading-relaxed" style={{ color: '#3d3429' }}>
            {master.description}
          </p>
        </div>

        {/* 分隔线 */}
        <div className="h-px mx-6" style={{ background: 'rgba(184, 134, 11, 0.1)' }} />

        {/* 风格特点 */}
        <div className="px-6 py-4">
          <div className="text-xs mb-2" style={{ color: '#7a6f5d' }}>解读风格</div>
          <p className="text-sm" style={{ color: '#3d3429' }}>{master.style}</p>
        </div>

        {/* 开场白 */}
        <div className="px-6 pb-4">
          <div className="text-xs mb-2" style={{ color: '#7a6f5d' }}>开场白</div>
          <p className="text-sm italic" style={{ color: '#9f1239' }}>
            "{master.greeting}"
          </p>
        </div>

        {/* 操作按钮 */}
        <div className="px-6 pb-8">
          <button
            onClick={handleSelect}
            className="w-full py-4 rounded-xl text-white font-medium text-base transition-all hover:opacity-90 active:scale-[0.98]"
            style={{ 
              background: 'linear-gradient(135deg, #9f1239 0%, #be123c 100%)',
              boxShadow: '0 4px 16px rgba(155, 35, 53, 0.3)'
            }}
          >
            由他来为我解读
          </button>
          <button
            onClick={onClose}
            className="w-full py-3 mt-2 text-sm"
            style={{ color: '#7a6f5d' }}
          >
            取消
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { 
            opacity: 0;
            transform: translateY(100%);
          }
          to { 
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
