/**
 * 八字排盘 API
 */
import { NextRequest, NextResponse } from 'next/server';
import { calculateBazi, generateBasicAnalysis } from '@/lib/bazi';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { birthDate, birthHour, gender } = body;
    
    if (!birthDate || birthHour === undefined || !gender) {
      return NextResponse.json(
        { error: '缺少必要参数' },
        { status: 400 }
      );
    }
    
    // 解析出生日期
    const date = new Date(birthDate);
    if (isNaN(date.getTime())) {
      return NextResponse.json(
        { error: '日期格式无效' },
        { status: 400 }
      );
    }
    
    // 计算八字
    const chart = calculateBazi(date, birthHour, gender);
    
    // 生成基础解读
    const analysis = generateBasicAnalysis(chart);
    
    return NextResponse.json({
      success: true,
      data: {
        chart,
        analysis
      }
    });
  } catch (error) {
    console.error('Bazi calculation error:', error);
    return NextResponse.json(
      { error: '排盘计算失败' },
      { status: 500 }
    );
  }
}
