import { NextRequest, NextResponse } from 'next/server';
import { calculateBazi } from '@/lib/bazi';
import { isSupabaseConfigured, getSupabaseClient, mockCharts } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ success: false, error: '缺少命盘ID' }, { status: 400 });
  }

  try {
    let chartData: any = null;

    if (isSupabaseConfigured) {
      const { data, error } = await getSupabaseClient()
        .from('user_charts')
        .select('*')
        .eq('id', parseInt(id))
        .single();

      if (error || !data) {
        return NextResponse.json({ success: false, error: '命盘不存在' }, { status: 404 });
      }

      chartData = data;
    } else {
      const mockChart = mockCharts.find(c => c.id === parseInt(id));
      if (!mockChart) {
        return NextResponse.json({ success: false, error: '命盘不存在' }, { status: 404 });
      }
      chartData = mockChart;
    }

    // 计算八字数据
    const baziResult = calculateBazi(chartData.birth_date, chartData.birth_hour || 12, chartData.gender || '男');

    return NextResponse.json({ 
      success: true, 
      data: {
        id: chartData.id,
        name: chartData.name,
        birthDate: chartData.birth_date,
        birthHour: chartData.birth_hour,
        gender: chartData.gender,
        ...baziResult
      }
    });
  } catch (error: any) {
    console.error('Error fetching chart:', error);
    return NextResponse.json({ success: false, error: error.message || '获取失败' }, { status: 500 });
  }
}
