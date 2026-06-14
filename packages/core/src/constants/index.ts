import type { MatchStage } from '../types';

export const TOURNAMENT_NAME = 'FIFA World Cup 2026';
export const TOURNAMENT_START_DATE = '2026-06-11';
export const TOURNAMENT_END_DATE = '2026-07-19';

export const DEFAULT_ELO = 1500;
export const ELO_K_GROUP = 60;
export const ELO_K_KNOCKOUT = 80;
export const ELO_K_QUALIFIER = 40;
export const ELO_HOME_ADVANTAGE = 100;

export const GROUPS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'] as const;

export const STAGES: MatchStage[] = [
  'group',
  'round_of_32',
  'round_of_16',
  'quarter_final',
  'semi_final',
  'third_place',
  'final',
];

export const STAGE_LABELS: Record<MatchStage, string> = {
  group: '小组赛',
  round_of_32: '三十二强',
  round_of_16: '十六强',
  quarter_final: '四分之一决赛',
  semi_final: '半决赛',
  third_place: '三四名决赛',
  final: '决赛',
};

// ⚠️ PLACEHOLDER DATA — 模拟站位，非真实赛果
// 48 teams for 2026 World Cup
// These are FABRICATED groupings with GUESSTIMATED ELO ratings
// Real team data comes from Football-Data.org API via sync
// DO NOT use this for actual betting or analysis
export const TEAMS_2026: Record<string, { name: string; group: string; elo: number }> = {
  USA: { name: '美国', group: 'A', elo: 1780 },
  MEX: { name: '墨西哥', group: 'A', elo: 1820 },
  FRA: { name: '法国', group: 'A', elo: 1960 },
  KSA: { name: '沙特阿拉伯', group: 'A', elo: 1550 },

  ARG: { name: '阿根廷', group: 'B', elo: 2020 },
  NED: { name: '荷兰', group: 'B', elo: 1900 },
  KOR: { name: '韩国', group: 'B', elo: 1720 },
  SEN: { name: '塞内加尔', group: 'B', elo: 1680 },

  BRA: { name: '巴西', group: 'C', elo: 1980 },
  GER: { name: '德国', group: 'C', elo: 1920 },
  JPN: { name: '日本', group: 'C', elo: 1700 },
  MAR: { name: '摩洛哥', group: 'C', elo: 1740 },

  ENG: { name: '英格兰', group: 'D', elo: 1940 },
  ESP: { name: '西班牙', group: 'D', elo: 1950 },
  IRN: { name: '伊朗', group: 'D', elo: 1600 },
  EGY: { name: '埃及', group: 'D', elo: 1580 },

  POR: { name: '葡萄牙', group: 'E', elo: 1930 },
  URU: { name: '乌拉圭', group: 'E', elo: 1840 },
  CRO: { name: '克罗地亚', group: 'E', elo: 1880 },
  CAN: { name: '加拿大', group: 'E', elo: 1620 },

  ITA: { name: '意大利', group: 'F', elo: 1900 },
  BEL: { name: '比利时', group: 'F', elo: 1860 },
  COL: { name: '哥伦比亚', group: 'F', elo: 1800 },
  NZL: { name: '新西兰', group: 'F', elo: 1400 },

  DEN: { name: '丹麦', group: 'G', elo: 1830 },
  SUI: { name: '瑞士', group: 'G', elo: 1810 },
  NGA: { name: '尼日利亚', group: 'G', elo: 1650 },
  QAT: { name: '卡塔尔', group: 'G', elo: 1500 },

  AUT: { name: '奥地利', group: 'H', elo: 1790 },
  CHI: { name: '智利', group: 'H', elo: 1750 },
  CIV: { name: '科特迪瓦', group: 'H', elo: 1660 },
  AUS: { name: '澳大利亚', group: 'H', elo: 1600 },

  SRB: { name: '塞尔维亚', group: 'I', elo: 1770 },
  SWE: { name: '瑞典', group: 'I', elo: 1780 },
  TUN: { name: '突尼斯', group: 'I', elo: 1570 },
  PAN: { name: '巴拿马', group: 'I', elo: 1450 },

  UKR: { name: '乌克兰', group: 'J', elo: 1760 },
  POL: { name: '波兰', group: 'J', elo: 1740 },
  CMR: { name: '喀麦隆', group: 'J', elo: 1590 },
  IRQ: { name: '伊拉克', group: 'J', elo: 1350 },

  NOR: { name: '挪威', group: 'K', elo: 1850 },
  TUR: { name: '土耳其', group: 'K', elo: 1790 },
  ALG: { name: '阿尔及利亚', group: 'K', elo: 1640 },
  CRC: { name: '哥斯达黎加', group: 'K', elo: 1550 },

  PAR: { name: '巴拉圭', group: 'L', elo: 1670 },
  GRE: { name: '希腊', group: 'L', elo: 1700 },
  GHA: { name: '加纳', group: 'L', elo: 1620 },
  CHN: { name: '中国', group: 'L', elo: 1400 },
};

// P2-11: World Cup average goals (2018+2022 combined, ~2.6 goals/match)
// Home bias is weaker in World Cup due to neutral venues
export const AVG_GOALS_HOME = 1.38;
export const AVG_GOALS_AWAY = 1.22;
export const AVG_GOALS_TOTAL = 2.60;
