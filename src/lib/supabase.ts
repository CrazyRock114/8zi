import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// 懒加载 Supabase 客户端，避免未配置时抛出错误
let supabaseInstance: SupabaseClient | null = null;

export const getSupabaseClient = (): SupabaseClient => {
  if (!supabaseInstance) {
    if (isSupabaseConfigured) {
      supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
    } else {
      // 未配置时抛出错误，让调用方处理
      throw new Error('Supabase is not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables.');
    }
  }
  return supabaseInstance;
};

// 为了向后兼容，提供一个 getter 函数
// 请使用 getSupabaseClient() 替代直接使用 supabase
export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    if (!isSupabaseConfigured) {
      console.warn('Supabase not configured. Using demo mode.');
      return () => ({ data: null, error: new Error('Supabase not configured') });
    }
    const client = getSupabaseClient();
    const value = (client as unknown as Record<string, unknown>)[prop as string];
    if (typeof value === 'function') {
      return value.bind(client);
    }
    return value;
  }
});

// 模拟用户数据（用于开发模式）
export const mockUser = {
  id: 'demo-user-id',
  email: 'demo@mingyu.app',
  name: '命遇体验用户',
  avatar_url: null,
  member_level: 'free',
  points: 50,
  member_expire_at: null,
};

// 模拟命盘数据
export const mockCharts = [
  {
    id: 1,
    name: '我的命盘',
    year_pillar: '辛丑',
    month_pillar: '丁酉',
    day_pillar: '壬午',
    hour_pillar: '辛亥',
    birth_date: '1995-06-15',
    birth_hour: 7,
    gender: '男',
    is_default: true,
    created_at: new Date().toISOString(),
  }
];

// 模拟咨询记录
export const mockConsults = [
  {
    id: 1,
    master_id: 'ziping',
    user_message: '我的事业运势如何？',
    assistant_message: '观尔命盘，事业运势需待时机...',
    created_at: new Date().toISOString(),
  }
];
