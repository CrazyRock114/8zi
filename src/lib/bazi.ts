/**
 * 八字算命核心算法
 * 基于宋代子平术法实现
 */

// 天干定义
export const HEAVENLY_STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];

// 地支定义
export const EARTHLY_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

// 天干阴阳
export const STEM_YIN_YANG: Record<string, '阳' | '阴'> = {
  '甲': '阳', '乙': '阴', '丙': '阳', '丁': '阴', '戊': '阳', '己': '阴', '庚': '阳', '辛': '阴', '壬': '阳', '癸': '阴'
};

// 天干五行
export const STEM_FIVE_ELEMENTS: Record<string, string> = {
  '甲': '木', '乙': '木', '丙': '火', '丁': '火', '戊': '土', '己': '土', '庚': '金', '辛': '金', '壬': '水', '癸': '水'
};

// 地支阴阳
export const BRANCH_YIN_YANG: Record<string, '阳' | '阴'> = {
  '子': '阳', '丑': '阴', '寅': '阳', '卯': '阴', '辰': '阳', '巳': '阴', '午': '阳', '未': '阴', '申': '阳', '酉': '阴', '戌': '阳', '亥': '阴'
};

// 地支五行
export const BRANCH_FIVE_ELEMENTS: Record<string, string> = {
  '子': '水', '丑': '土', '寅': '木', '卯': '木', '辰': '土', '巳': '火', '午': '火', '未': '土', '申': '金', '酉': '金', '戌': '土', '亥': '水'
};

// 地支藏干（地支中隐藏的天干）
export const BRANCH_HIDDEN_STEMS: Record<string, string[]> = {
  '子': ['癸'],
  '丑': ['己', '癸', '辛'],
  '寅': ['甲', '丙', '戊'],
  '卯': ['乙'],
  '辰': ['戊', '乙', '癸'],
  '巳': ['丙', '庚', '戊'],
  '午': ['丁', '己'],
  '未': ['己', '丁', '乙'],
  '申': ['庚', '壬', '戊'],
  '酉': ['辛'],
  '戌': ['戊', '辛', '丁'],
  '亥': ['壬', '甲']
};

// 五行相生
export const WUXING_SHENG: Record<string, string[]> = {
  '木': ['火'],
  '火': ['土'],
  '土': ['金'],
  '金': ['水'],
  '水': ['木']
};

// 五行相克
export const WUXING_KE: Record<string, string[]> = {
  '木': ['土'],
  '土': ['水'],
  '水': ['火'],
  '火': ['金'],
  '金': ['木']
};

// 十神定义（以日干为中心）
export interface TenGod {
  name: string;
  type: '比肩' | '劫财' | '食神' | '伤官' | '正财' | '偏财' | '正官' | '七杀' | '正印' | '偏印';
  description: string;
}

// 五行对应十神
export const WUXING_TO_TEN_GOD: Record<string, Record<string, TenGod['type']>> = {
  '甲': { '木': '比肩', '丙': '食神', '丁': '伤官', '戊': '偏财', '己': '正财', '庚': '七杀', '辛': '正官', '壬': '偏印', '癸': '正印' },
  '乙': { '木': '劫财', '丙': '伤官', '丁': '食神', '戊': '正财', '己': '偏财', '庚': '正官', '辛': '七杀', '壬': '正印', '癸': '偏印' },
  '丙': { '火': '比肩', '戊': '食神', '己': '伤官', '庚': '偏财', '辛': '正财', '壬': '七杀', '癸': '正官', '甲': '偏印', '乙': '正印' },
  '丁': { '火': '劫财', '戊': '伤官', '己': '食神', '庚': '正财', '辛': '偏财', '壬': '正官', '癸': '七杀', '甲': '正印', '乙': '偏印' },
  '戊': { '土': '比肩', '庚': '食神', '辛': '伤官', '壬': '偏财', '癸': '正财', '甲': '七杀', '乙': '正官', '丙': '偏印', '丁': '正印' },
  '己': { '土': '劫财', '庚': '伤官', '辛': '食神', '壬': '正财', '癸': '偏财', '甲': '正官', '乙': '七杀', '丙': '正印', '丁': '偏印' },
  '庚': { '金': '比肩', '壬': '食神', '癸': '伤官', '甲': '偏财', '乙': '正财', '丙': '七杀', '丁': '正官', '戊': '偏印', '己': '正印' },
  '辛': { '金': '劫财', '壬': '伤官', '癸': '食神', '甲': '正财', '乙': '偏财', '丙': '正官', '丁': '七杀', '戊': '正印', '己': '偏印' },
  '壬': { '水': '比肩', '甲': '食神', '乙': '伤官', '丙': '偏财', '丁': '正财', '戊': '七杀', '己': '正官', '庚': '偏印', '辛': '正印' },
  '癸': { '水': '劫财', '甲': '伤官', '乙': '食神', '丙': '正财', '丁': '偏财', '戊': '正官', '己': '七杀', '庚': '正印', '辛': '偏印' }
};

// 十神含义
export const TEN_GOD_MEANINGS: Record<TenGod['type'], string> = {
  '比肩': '代表同辈、朋友、竞争',
  '劫财': '代表异性朋友、竞争对手',
  '食神': '代表才华、表达、享受',
  '伤官': '代表创造力、叛逆、口才',
  '正财': '代表正当财富、男命妻子',
  '偏财': '代表意外之财、男命情人',
  '正官': '代表正式事业、女命丈夫',
  '七杀': '代表压力、挑战、权力',
  '正印': '代表学历、母亲、贵人',
  '偏印': '代表继母、创意、偏门'
};

// 节气定义（每年略有差异，此处使用近似值）
export const JIEQI = [
  '小寒', '大寒', '立春', '雨水', '惊蛰', '春分',
  '清明', '谷雨', '立夏', '小满', '芒种', '夏至',
  '小暑', '大暑', '立秋', '处暑', '白露', '秋分',
  '寒露', '霜降', '立冬', '小雪', '大雪', '冬至'
];

// 节气对应月份（用于判断月柱）
export const JIEQI_TO_MONTH: Record<string, number> = {
  '立春': 1, '雨水': 1, '惊蛰': 2, '春分': 2, '清明': 3, '谷雨': 3,
  '立夏': 4, '小满': 4, '芒种': 5, '夏至': 5, '小暑': 6, '大暑': 6,
  '立秋': 7, '处暑': 7, '白露': 8, '秋分': 8, '寒露': 9, '霜降': 9,
  '立冬': 10, '小雪': 10, '大雪': 11, '冬至': 11, '小寒': 12, '大寒': 12
};

// 时辰地支
export const HOUR_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

// 时辰对应小时
export const HOUR_RANGE: Record<string, [number, number]> = {
  '子': [23, 1], '丑': [1, 3], '寅': [3, 5], '卯': [5, 7],
  '辰': [7, 9], '巳': [9, 11], '午': [11, 13], '未': [13, 15],
  '申': [15, 17], '酉': [17, 19], '戌': [19, 21], '亥': [21, 23]
};

// 纳音五行
export const NAYIN: Record<string, string> = {
  '甲子': '海中金', '乙丑': '海中金', '丙寅': '炉中火', '丁卯': '炉中火',
  '戊辰': '大林木', '己巳': '大林木', '庚午': '路旁土', '辛未': '路旁土',
  '壬申': '剑锋金', '癸酉': '剑锋金', '甲戌': '山头火', '乙亥': '山头火',
  '丙子': '涧下水', '丁丑': '涧下水', '戊寅': '城头土', '己卯': '城头土',
  '庚辰': '白蜡金', '辛巳': '白蜡金', '壬午': '杨柳木', '癸未': '杨柳木',
  '甲申': '井泉水', '乙酉': '井泉水', '丙戌': '屋上土', '丁亥': '屋上土',
  '戊子': '霹雳火', '己丑': '霹雳火', '庚寅': '松柏木', '辛卯': '松柏木',
  '壬辰': '长流水', '癸巳': '长流水', '甲午': '砂石金', '乙未': '砂石金',
  '丙申': '山下火', '丁酉': '山下火', '戊戌': '平地木', '己亥': '平地木',
  '庚子': '壁上土', '辛丑': '壁上土', '壬寅': '金箔金', '癸卯': '金箔金',
  '甲辰': '覆灯火', '乙巳': '覆灯火', '丙午': '天河水', '丁未': '天河水',
  '戊申': '大驿土', '己酉': '大驿土', '庚戌': '钗钏金', '辛亥': '钗钏金',
  '壬子': '桑柘木', '癸丑': '桑柘木', '甲寅': '大溪水', '乙卯': '大溪水',
  '丙辰': '砂中土', '丁巳': '砂中土', '戊午': '天上火', '己未': '天上火',
  '庚申': '石榴木', '辛酉': '石榴木', '壬戌': '大海水', '癸亥': '大海水'
};

// 地支方位
export const BRANCH_DIRECTION: Record<string, string> = {
  '子': '正北', '丑': '东北', '寅': '东北', '卯': '正东', '辰': '东南',
  '巳': '东南', '午': '正南', '未': '西南', '申': '西南', '酉': '正西',
  '戌': '西北', '亥': '西北'
};

// 神煞定义
export const SHENSHA: Record<string, { name: string; condition: string; description: string }> = {
  '桃花': { name: '桃花', condition: '子午卯酉', description: '主感情、魅力、桃花运' },
  '驿马': { name: '驿马', condition: '寅申巳亥', description: '主变动、迁移、奔波' },
  '文昌': { name: '文昌', condition: '甲乙见巳午', description: '主学业、智慧、文采' },
  '天乙贵人': { name: '天乙贵人', condition: '甲戊牛羊', description: '主贵人相助、逢凶化吉' },
  '将星': { name: '将星', condition: '子午卯酉见三合', description: '主领导能力、权力' },
  '华盖': { name: '华盖', condition: '辰戌丑未', description: '主才艺、孤独、宗教缘' },
  '羊刃': { name: '羊刃', condition: '甲卯乙寅', description: '主刚强、冲动、意外' },
  '空亡': { name: '空亡', condition: '甲子起九宫', description: '主空缺、不实、变化' }
};

/**
 * 获取天干索引
 */
export function getStemIndex(stem: string): number {
  return HEAVENLY_STEMS.indexOf(stem);
}

/**
 * 获取地支索引
 */
export function getBranchIndex(branch: string): number {
  return EARTHLY_BRANCHES.indexOf(branch);
}

/**
 * 计算指定日期的儒略日数
 */
export function toJulianDay(date: Date): number {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const h = date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
  
  let year = y;
  let month = m;
  
  if (m <= 2) {
    year = y - 1;
    month = m + 12;
  }
  
  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);
  
  return Math.floor(365.25 * (year + 4716)) + 
         Math.floor(30.6001 * (month + 1)) + 
         d + h / 24 + B - 1524.5;
}

/**
 * 获取农历年（以立春为界）
 */
export function getLunarYear(date: Date): number {
  // 简化计算：使用公历年前三个月判断
  const month = date.getMonth() + 1;
  const day = date.getDate();
  
  // 立春通常在2月3-5日
  if (month < 2 || (month === 2 && day < 4)) {
    return date.getFullYear() - 1;
  }
  return date.getFullYear();
}

/**
 * 估算节气（简化版，实际需要精确天文计算）
 */
export function estimateJieqi(date: Date): string {
  // 使用近似公式计算节气
  const jd = toJulianDay(date);
  const d = jd - 2451545.0;
  const g = 357.529 + 0.98560028 * d;
  const c = 1.915 * Math.sin(g * Math.PI / 180) + 0.020 * Math.sin(2 * g * Math.PI / 180);
  const l = 280.466 + 0.9856474 * d + c;
  const sunLong = l % 360;
  
  // 计算接近的节气
  const jieqiAngle = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 345, 15];
  const jieqiNames = ['冬至', '小寒', '大寒', '立春', '雨水', '惊蛰', '春分', '清明', '谷雨', '立夏', '小满', '芒种', '夏至', '小暑'];
  
  for (let i = 0; i < jieqiAngle.length; i++) {
    if (Math.abs(sunLong - jieqiAngle[i]) < 15) {
      return jieqiNames[i];
    }
  }
  
  return 'Unknown';
}

/**
 * 计算年柱
 */
export function getYearPillar(date: Date): string {
  const year = getLunarYear(date);
  
  // 年干计算：1984年为甲子年
  const baseYear = 1984;
  const baseStemIndex = 0; // 甲子
  
  const yearDiff = year - baseYear;
  const stemIndex = ((yearDiff % 10) + 10) % 10;
  const branchIndex = ((yearDiff % 12) + 12) % 12;
  
  return HEAVENLY_STEMS[stemIndex] + EARTHLY_BRANCHES[branchIndex];
}

/**
 * 计算月柱（以节气为界）
 */
export function getMonthPillar(date: Date, yearStem: string): string {
  // 确定月令地支
  const month = date.getMonth() + 1;
  const day = date.getDate();
  
  // 节气分界（简化判断）
  const jieqi = estimateJieqi(date);
  const actualMonth = JIEQI_TO_MONTH[jieqi] || month;
  
  // 月令地支（固定对应）
  const monthBranches = ['寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥', '子', '丑'];
  
  // 年干决定月干（五虎遁）
  const yearStemIndex = getStemIndex(yearStem);
  const monthStems = [
    ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'],
    ['丙', '丁', '戊', '己', '庚', '辛', '壬', '癸', '甲', '乙'],
    ['戊', '己', '庚', '辛', '壬', '癸', '甲', '乙', '丙', '丁'],
    ['庚', '辛', '壬', '癸', '甲', '乙', '丙', '丁', '戊', '己'],
    ['壬', '癸', '甲', '乙', '丙', '丁', '戊', '己', '庚', '辛'],
    ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'],
    ['丙', '丁', '戊', '己', '庚', '辛', '壬', '癸', '甲', '乙'],
    ['戊', '己', '庚', '辛', '壬', '癸', '甲', '乙', '丙', '丁'],
    ['庚', '辛', '壬', '癸', '甲', '乙', '丙', '丁', '戊', '己'],
    ['壬', '癸', '甲', '乙', '丙', '丁', '戊', '己', '庚', '辛'],
    ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'],
    ['丙', '丁', '戊', '己', '庚', '辛', '壬', '癸', '甲', '乙']
  ];
  
  const monthIndex = (actualMonth - 1) % 12;
  const monthStem = monthStems[monthIndex][yearStemIndex];
  const monthBranch = monthBranches[monthIndex];
  
  return monthStem + monthBranch;
}

/**
 * 计算日柱（使用蔡勒公式变体）
 */
export function getDayPillar(date: Date): string {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  
  // 如果是1月或2月，视为上一年的13月或14月
  let year = y;
  let month = m;
  if (m <= 2) {
    year -= 1;
    month += 12;
  }
  
  // 蔡勒公式计算星期
  const c = Math.floor(year / 100);
  const y_ = year % 100;
  const w = y_ + Math.floor(y_ / 4) + Math.floor(c / 4) - 2 * c + Math.floor(26 * (month + 1) / 10) + d - 1;
  const dayOfWeek = ((w % 7) + 7) % 7; // 0=周日
  
  // 计算日柱需要累计天数
  // 以2000年1月1日（庚辰日）为基准
  const baseDate = new Date(2000, 0, 1);
  const diffDays = Math.floor((date.getTime() - baseDate.getTime()) / (1000 * 60 * 60 * 24));
  
  // 庚辰日的索引：庚=6, 辰=4
  const baseStemIndex = 6; // 庚
  const baseBranchIndex = 4; // 辰
  
  const stemIndex = ((baseStemIndex + diffDays) % 10 + 10) % 10;
  const branchIndex = ((baseBranchIndex + diffDays) % 12 + 12) % 12;
  
  return HEAVENLY_STEMS[stemIndex] + EARTHLY_BRANCHES[branchIndex];
}

/**
 * 计算时柱
 */
export function getHourPillar(dayStem: string, hour: number): string {
  // 确定时支
  const hourBranchIndex = Math.floor((hour + 1) / 2) % 12;
  const hourBranch = HOUR_BRANCHES[hourBranchIndex];
  
  // 日干决定时干（五鼠遁）
  const dayStemIndex = getStemIndex(dayStem);
  const hourStems = [
    ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'],
    ['丙', '丁', '戊', '己', '庚', '辛', '壬', '癸', '甲', '乙'],
    ['戊', '己', '庚', '辛', '壬', '癸', '甲', '乙', '丙', '丁'],
    ['庚', '辛', '壬', '癸', '甲', '乙', '丙', '丁', '戊', '己'],
    ['壬', '癸', '甲', '乙', '丙', '丁', '戊', '己', '庚', '辛'],
    ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'],
    ['丙', '丁', '戊', '己', '庚', '辛', '壬', '癸', '甲', '乙'],
    ['戊', '己', '庚', '辛', '壬', '癸', '甲', '乙', '丙', '丁'],
    ['庚', '辛', '壬', '癸', '甲', '乙', '丙', '丁', '戊', '己'],
    ['壬', '癸', '甲', '乙', '丙', '丁', '戊', '己', '庚', '辛'],
    ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'],
    ['丙', '丁', '戊', '己', '庚', '辛', '壬', '癸', '甲', '乙']
  ];
  
  const hourStem = hourStems[hourBranchIndex][dayStemIndex];
  return hourStem + hourBranch;
}

/**
 * 获取十神
 */
export function getTenGods(dayStem: string, otherStem: string): TenGod['type'] | null {
  const dayElement = STEM_FIVE_ELEMENTS[dayStem];
  const otherElement = STEM_FIVE_ELEMENTS[otherStem];
  
  if (!dayElement || !otherElement) return null;
  
  const mapping = WUXING_TO_TEN_GOD[dayStem];
  return mapping?.[otherElement] || null;
}

/**
 * 计算五行数量
 */
export function countFiveElements(pillar: string): Record<string, number> {
  const counts: Record<string, number> = { '木': 0, '火': 0, '土': 0, '金': 0, '水': 0 };
  
  for (const char of pillar) {
    if (STEM_FIVE_ELEMENTS[char]) {
      counts[STEM_FIVE_ELEMENTS[char]]++;
    }
    if (BRANCH_FIVE_ELEMENTS[char]) {
      counts[BRANCH_FIVE_ELEMENTS[char]]++;
    }
    // 地支藏干也计算
    if (BRANCH_HIDDEN_STEMS[char]) {
      for (const hiddenStem of BRANCH_HIDDEN_STEMS[char]) {
        counts[STEM_FIVE_ELEMENTS[hiddenStem]]++;
      }
    }
  }
  
  return counts;
}

/**
 * 判断日主强弱
 */
export function judgeDayMasterStrength(
  dayStem: string, 
  monthBranch: string,
  fiveElements: Record<string, number>
): '强' | '弱' | '中和' {
  const dayElement = STEM_FIVE_ELEMENTS[dayStem];
  const monthElement = BRANCH_FIVE_ELEMENTS[monthBranch];
  
  // 计算得令程度（月令）
  let score = 0;
  
  // 月令权重最大
  if (dayElement === monthElement) {
    score += 3;
  } else if (WUXING_SHENG[dayElement]?.includes(monthElement)) {
    score += 1;
  } else if (WUXING_KE[dayElement]?.includes(monthElement)) {
    score -= 2;
  }
  
  // 自身数量
  score += fiveElements[dayElement] - 2;
  
  // 生扶和克泄
  for (const [element, count] of Object.entries(fiveElements)) {
    if (element === dayElement) continue;
    if (WUXING_SHENG[dayElement]?.includes(element)) {
      score += count * 0.5;
    }
    if (WUXING_KE[dayElement]?.includes(element)) {
      score -= count * 0.8;
    }
  }
  
  if (score > 2) return '强';
  if (score < -2) return '弱';
  return '中和';
}

/**
 * 计算大运
 */
export function calculateDaYun(
  birthDate: Date,
  gender: '男' | '女',
  monthBranch: string
): Array<{ age: number; pillar: string; description: string }> {
  const daYuns: Array<{ age: number; pillar: string; description: string }> = [];
  
  // 顺逆排规则
  const monthIndex = getBranchIndex(monthBranch);
  const branches = [...EARTHLY_BRANCHES.slice(monthIndex + 1), ...EARTHLY_BRANCHES.slice(0, monthIndex + 1)];
  
  // 阳男阴女顺，阴男阳女逆
  const yearStem = getYearPillar(birthDate)[0];
  const isYangYear = STEM_YIN_YANG[yearStem] === '阳';
  const isYangGender = gender === '男';
  const isForward = isYangYear === isYangGender;
  
  const orderedBranches = isForward ? branches : [...branches].reverse();
  
  // 简化起大运年龄计算（实际需要精确到天数）
  let age = 0;
  for (let i = 0; i < 12 && i < orderedBranches.length; i++) {
    const branch = orderedBranches[i];
    const nextBranch = orderedBranches[(i + 1) % 12];
    
    // 计算该大运的天干
    const monthStem = getMonthPillar(birthDate, yearStem)[0];
    const monthStemIndex = getStemIndex(monthStem);
    const yearStemIndex = getStemIndex(yearStem);
    
    let stemIndex: number;
    if (isForward) {
      stemIndex = (monthStemIndex + i + 1) % 10;
    } else {
      stemIndex = (monthStemIndex - i - 1 + 10) % 10;
    }
    
    const pillar = HEAVENLY_STEMS[stemIndex] + branch;
    
    // 判断吉凶（简化）
    const element = BRANCH_FIVE_ELEMENTS[branch];
    const dayStem = getDayPillar(birthDate)[0];
    const dayElement = STEM_FIVE_ELEMENTS[dayStem];
    
    let description = '';
    if (element === dayElement || WUXING_SHENG[dayElement]?.includes(element)) {
      description = '用神到位，运势上升';
    } else if (WUXING_KE[dayElement]?.includes(element)) {
      description = '忌神主导，需谨慎行事';
    } else {
      description = '平稳发展，稳中求进';
    }
    
    daYuns.push({ age: age, pillar, description });
    age += 10;
  }
  
  return daYuns;
}

/**
 * 计算流年
 */
export function calculateLiuNian(
  year: number,
  dayStem: string
): Array<{ year: number; pillar: string; element: string }> {
  const result: Array<{ year: number; pillar: string; element: string }> = [];
  
  for (let y = year; y < year + 10; y++) {
    const pillar = getYearPillar(new Date(y, 0, 1));
    const element = STEM_FIVE_ELEMENTS[pillar[0]] || '';
    result.push({ year: y, pillar, element });
  }
  
  return result;
}

/**
 * 八字排盘主函数
 */
export interface BaziChart {
  yearPillar: string;
  monthPillar: string;
  dayPillar: string;
  hourPillar: string;
  yearStem: string;
  yearBranch: string;
  monthStem: string;
  monthBranch: string;
  dayStem: string;
  dayBranch: string;
  hourStem: string;
  hourBranch: string;
  nayin: string;
  fiveElements: Record<string, number>;
  tenGods: {
    year: TenGod['type'][];
    month: TenGod['type'][];
    hour: TenGod['type'][];
  };
  dayMasterStrength: '强' | '弱' | '中和';
  hiddenStems: Record<string, string[]>;
  shenshas: string[];
  mingGong: string; // 命宫
  birthDate: string; // 出生日期
  birthHour: number; // 出生时辰
  gender: string; // 性别
}

export function calculateBazi(
  birthDate: Date,
  birthHour: number,
  gender: '男' | '女'
): BaziChart {
  // 计算四柱
  const yearPillar = getYearPillar(birthDate);
  const monthPillar = getMonthPillar(birthDate, yearPillar[0]);
  const dayPillar = getDayPillar(birthDate);
  const hourPillar = getHourPillar(dayPillar[0], birthHour);
  
  const yearStem = yearPillar[0];
  const yearBranch = yearPillar[1];
  const monthStem = monthPillar[0];
  const monthBranch = monthPillar[1];
  const dayStem = dayPillar[0];
  const dayBranch = dayPillar[1];
  const hourStem = hourPillar[0];
  const hourBranch = hourPillar[1];
  
  // 纳音五行
  const nayin = NAYIN[yearPillar] || 'Unknown';
  
  // 计算五行数量
  const allPillars = yearPillar + monthPillar + dayPillar + hourPillar;
  const fiveElements = countFiveElements(allPillars);
  
  // 计算十神
  const tenGods = {
    year: [getTenGods(dayStem, yearStem)].filter(Boolean) as TenGod['type'][],
    month: [getTenGods(dayStem, monthStem)].filter(Boolean) as TenGod['type'][],
    hour: [getTenGods(dayStem, hourStem)].filter(Boolean) as TenGod['type'][]
  };
  
  // 判断日主强弱
  const dayMasterStrength = judgeDayMasterStrength(dayStem, monthBranch, fiveElements);
  
  // 地支藏干
  const hiddenStems: Record<string, string[]> = {
    year: BRANCH_HIDDEN_STEMS[yearBranch] || [],
    month: BRANCH_HIDDEN_STEMS[monthBranch] || [],
    day: BRANCH_HIDDEN_STEMS[dayBranch] || [],
    hour: BRANCH_HIDDEN_STEMS[hourBranch] || []
  };
  
  // 简单神煞判断
  const shenshas: string[] = [];
  const allBranches = [yearBranch, monthBranch, dayBranch, hourBranch];
  
  if (allBranches.some(b => ['子', '午', '卯', '酉'].includes(b))) {
    shenshas.push('桃花');
  }
  if (allBranches.some(b => ['寅', '申', '巳', '亥'].includes(b))) {
    shenshas.push('驿马');
  }
  if (allBranches.some(b => ['辰', '戌', '丑', '未'].includes(b))) {
    shenshas.push('华盖');
  }
  
  // 计算命宫（简化）
  const mingGong = calculateMingGong(monthBranch, hourBranch);
  
  return {
    yearPillar,
    monthPillar,
    dayPillar,
    hourPillar,
    yearStem,
    yearBranch,
    monthStem,
    monthBranch,
    dayStem,
    dayBranch,
    hourStem,
    hourBranch,
    nayin,
    fiveElements,
    tenGods,
    dayMasterStrength,
    hiddenStems,
    shenshas,
    mingGong,
    birthDate: `${birthDate.getFullYear()}-${String(birthDate.getMonth() + 1).padStart(2, '0')}-${String(birthDate.getDate()).padStart(2, '0')}`,
    birthHour,
    gender
  };
}

/**
 * 计算命宫（简化版）
 */
function calculateMingGong(monthBranch: string, hourBranch: string): string {
  const monthIndex = getBranchIndex(monthBranch);
  const hourIndex = getBranchIndex(hourBranch);
  
  const mingGongIndex = (monthIndex * 2 - hourIndex + 12) % 12;
  return HEAVENLY_STEMS[0] + EARTHLY_BRANCHES[mingGongIndex]; // 简化：年干固定为甲
}

/**
 * 时辰名称
 */
export function getHourName(hour: number): string {
  const index = Math.floor((hour + 1) / 2) % 12;
  return HOUR_BRANCHES[index];
}

/**
 * 时辰名称映射（带时间段）
 */
export const HOUR_NAMES: Record<string, [string, string]> = {
  '子': ['子时', '23:00-01:00'],
  '丑': ['丑时', '01:00-03:00'],
  '寅': ['寅时', '03:00-05:00'],
  '卯': ['卯时', '05:00-07:00'],
  '辰': ['辰时', '07:00-09:00'],
  '巳': ['巳时', '09:00-11:00'],
  '午': ['午时', '11:00-13:00'],
  '未': ['未时', '13:00-15:00'],
  '申': ['申时', '15:00-17:00'],
  '酉': ['酉时', '17:00-19:00'],
  '戌': ['戌时', '19:00-21:00'],
  '亥': ['亥时', '21:00-23:00']
};

/**
 * 生成八字解读
 */
export function generateBasicAnalysis(chart: BaziChart): {
  personality: string;
  strengths: string[];
  weaknesses: string[];
  suitableCareers: string[];
  advice: string;
} {
  const dayElement = STEM_FIVE_ELEMENTS[chart.dayStem];
  const dayYinYang = STEM_YIN_YANG[chart.dayStem];
  
  // 性格描述
  let personality = '';
  if (dayYinYang === '阳') {
    if (dayElement === '木') {
      personality = '你性格直爽，有进取心，做事果断，具有领导才能。';
    } else if (dayElement === '火') {
      personality = '你热情开朗，富有感染力，善于表达和社交。';
    } else if (dayElement === '土') {
      personality = '你稳重踏实，为人厚道，善于积累和守成。';
    } else if (dayElement === '金') {
      personality = '你刚毅果断，讲义气，有决断力和执行力。';
    } else if (dayElement === '水') {
      personality = '你聪慧灵活，善于变通，具有很强的适应能力。';
    }
  } else {
    if (dayElement === '木') {
      personality = '你心思细腻，善于思考，有艺术气质和审美能力。';
    } else if (dayElement === '火') {
      personality = '你温柔细腻，重感情，善于照顾他人感受。';
    } else if (dayElement === '土') {
      personality = '你含蓄内敛，稳重可靠，善于策划和规划。';
    } else if (dayElement === '金') {
      personality = '你细腻敏感，善于分析，有较强的洞察力。';
    } else if (dayElement === '水') {
      personality = '你柔和圆融，适应力强，善于协调和沟通。';
    }
  }
  
  // 优劣势分析
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  
  const mainElement = Object.entries(chart.fiveElements)
    .sort((a, b) => b[1] - a[1])[0];
  
  if (mainElement[0] === dayElement && mainElement[1] >= 3) {
    strengths.push(`${mainElement[0]}气旺盛，自信心强`);
  }
  
  if (chart.tenGods.month.includes('正印') || chart.tenGods.month.includes('偏印')) {
    strengths.push('有文昌之运，学识渊博');
  }
  
  if (chart.tenGods.month.includes('食神') || chart.tenGods.month.includes('伤官')) {
    strengths.push('才华出众，表达能力强');
  }
  
  if (chart.tenGods.year.includes('正官') || chart.tenGods.year.includes('七杀')) {
    strengths.push('事业心强，有管理能力');
  }
  
  // 适合职业
  const suitableCareers: string[] = [];
  
  if (chart.tenGods.month.includes('食神') || chart.tenGods.month.includes('伤官')) {
    suitableCareers.push('教育培训', '媒体传播', '艺术创作');
  }
  
  if (chart.tenGods.month.includes('正财') || chart.tenGods.month.includes('偏财')) {
    suitableCareers.push('金融投资', '商务贸易', '企业管理');
  }
  
  if (chart.tenGods.month.includes('正官') || chart.tenGods.month.includes('七杀')) {
    suitableCareers.push('政府机关', '法律', '企业管理');
  }
  
  if (chart.tenGods.month.includes('正印') || chart.tenGods.month.includes('偏印')) {
    suitableCareers.push('学术研究', '技术开发', '医疗健康');
  }
  
  // 建议
  const advice = chart.dayMasterStrength === '强'
    ? '你命局偏强，宜适当收敛锋芒，多听取他人意见，注意控制情绪。'
    : chart.dayMasterStrength === '弱'
    ? '你命局偏弱，宜主动进取，多与他人合作，注意调理身体。'
    : '你的命局较为平衡，宜保持现状，稳中求进。';
  
  return { personality, strengths, weaknesses, suitableCareers, advice };
}
