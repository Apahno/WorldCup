'use client';

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

export type Lang = 'zh' | 'en';

// ── FIFA code → ISO 3166-1 alpha-2 (for flag emoji) ──

const FIFA_TO_ISO: Record<string, string> = {
  USA: 'US', MEX: 'MX', FRA: 'FR', KSA: 'SA',
  ARG: 'AR', SEN: 'SN', NED: 'NL', KOR: 'KR',
  BRA: 'BR', MAR: 'MA', GER: 'DE', JPN: 'JP',
  ENG: 'GB', EGY: 'EG', ESP: 'ES', IRN: 'IR',
  POR: 'PT', CAN: 'CA', URU: 'UY', URY: 'UY', CRO: 'HR',
  ITA: 'IT', NZL: 'NZ', BEL: 'BE', COL: 'CO',
  DEN: 'DK', QAT: 'QA', SUI: 'CH', NGA: 'NG',
  AUT: 'AT', AUS: 'AU', CHI: 'CL', CIV: 'CI',
  SRB: 'RS', PAN: 'PA', SWE: 'SE', TUN: 'TN',
  UKR: 'UA', IRQ: 'IQ', POL: 'PL', CMR: 'CM',
  NOR: 'NO', CRC: 'CR', TUR: 'TR', ALG: 'DZ',
  PAR: 'PY', CHN: 'CN', GRE: 'GR', GHA: 'GH',
  UZB: 'UZ', RSA: 'ZA',
  BIH: 'BA', COD: 'CD', CPV: 'CV', CUR: 'CW',
  CZE: 'CZ', ECU: 'EC', HAI: 'HT', JOR: 'JO', SCO: 'GB',
};

/**
 * Get ISO alpha-2 code from FIFA code. Returns '' if unknown.
 */
export function fifaToIso(fifaCode: string): string {
  return FIFA_TO_ISO[fifaCode] ?? '';
}

/**
 * Get flag image URL from FIFA code. Uses flagcdn.com (free, no API key).
 */
export function teamFlagUrl(fifaCode: string): string {
  const iso = FIFA_TO_ISO[fifaCode];
  if (!iso) return '';
  return `https://flagcdn.com/w40/${iso.toLowerCase()}.png`;
}

/**
 * Legacy: returns flag emoji string (may not render on Windows).
 */
export function teamFlag(fifaCode: string): string {
  const iso = FIFA_TO_ISO[fifaCode];
  if (!iso) return '';
  return String.fromCodePoint(...[...iso].map(c => 0x1F1E6 - 65 + c.charCodeAt(0)));
}

/**
 * React component: renders a flag image from FIFA code.
 */
export function FlagImg({ fifaCode, size = 20 }: { fifaCode: string; size?: number }) {
  const url = teamFlagUrl(fifaCode);
  if (!url) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={fifaCode} width={size} height={Math.round(size * 0.67)} className="inline-block rounded-sm" style={{ verticalAlign: 'middle' }} />;
}

// ── Team name translations (FIFA code → localized name) ──

const TEAM_NAMES: Record<Lang, Record<string, string>> = {
  zh: {
    USA: '美国', MEX: '墨西哥', FRA: '法国', KSA: '沙特',
    ARG: '阿根廷', SEN: '塞内加尔', NED: '荷兰', KOR: '韩国',
    BRA: '巴西', MAR: '摩洛哥', GER: '德国', JPN: '日本',
    ENG: '英格兰', EGY: '埃及', ESP: '西班牙', IRN: '伊朗',
    POR: '葡萄牙', CAN: '加拿大', URU: '乌拉圭', CRO: '克罗地亚',
    ITA: '意大利', NZL: '新西兰', BEL: '比利时', COL: '哥伦比亚',
    DEN: '丹麦', QAT: '卡塔尔', SUI: '瑞士', NGA: '尼日利亚',
    AUT: '奥地利', AUS: '澳大利亚', CHI: '智利', CIV: '科特迪瓦',
    SRB: '塞尔维亚', PAN: '巴拿马', SWE: '瑞典', TUN: '突尼斯',
    UKR: '乌克兰', IRQ: '伊拉克', POL: '波兰', CMR: '喀麦隆',
    NOR: '挪威', CRC: '哥斯达黎加', TUR: '土耳其', ALG: '阿尔及利亚',
    PAR: '巴拉圭', CHN: '中国', GRE: '希腊', GHA: '加纳',
    UZB: '乌兹别克斯坦', RSA: '南非',
    BIH: '波黑', COD: '刚果(金)', CPV: '佛得角', CUR: '库拉索',
    CZE: '捷克', ECU: '厄瓜多尔', HAI: '海地', JOR: '约旦', SCO: '苏格兰', URY: '乌拉圭',
  },
  en: {}, // English names come from DB, no mapping needed
};

export function teamName(fifaCode: string, lang: Lang): string {
  return TEAM_NAMES[lang]?.[fifaCode] ?? fifaCode;
}

// ── Translation dictionary ──

const dict: Record<Lang, Record<string, string>> = {
  zh: {
    'app.title': 'World Cup 2026 预测',
    'app.desc': 'AI + 统计 + 社区，全方位世界杯预测',
    'app.countdown': '距开幕还有 {n} 天',
    'app.footer': '数据仅供参考，不作投注依据',

    'nav.home': '首页',
    'nav.matches': '比赛',
    'nav.teams': '球队',
    'nav.predictions': '预测',
    'nav.standings': '积分榜',

    'home.ai.title': 'AI 预测',
    'home.ai.desc': '大语言模型综合多维数据智能分析',
    'home.stat.title': '统计模型',
    'home.stat.desc': 'ELO 评分 + 泊松分布，透明可解释',
    'home.comm.title': '社区投票',
    'home.comm.desc': '汇聚球迷智慧，群体预测力量',
    'home.upcoming': '即将进行的比赛',
    'home.viewAll': '查看全部',

    'matches.title': '比赛列表',
    'matches.all': '全部',
    'matches.loading': '加载中...',
    'match.detail.loading': '加载比赛数据...',
    'match.detail.notFound': '比赛未找到',
    'match.detail.genPredict': '正在生成预测...',
    'match.detail.genDesc': 'ELO评分 + 泊松分布 + 社区投票混合计算',
    'match.detail.closed': '比赛已结束，预测窗口关闭',
    'match.detail.liveRefresh': '实时数据每15秒自动刷新',

    'stage.group': '小组赛',
    'stage.round_of_32': '三十二强',
    'stage.round_of_16': '十六强',
    'stage.quarter_final': '四分之一决赛',
    'stage.semi_final': '半决赛',
    'stage.third_place': '三四名决赛',
    'stage.final': '决赛',

    'status.scheduled': '未开始',
    'status.live': 'LIVE',
    'status.finished': '已结束',
    'status.vs': 'VS',

    'pred.tab.ensemble': '混合',
    'pred.tab.ml': 'AI',
    'pred.tab.stat': '统计',
    'pred.tab.community': '社区',
    'pred.score': '预测比分',
    'pred.winner': '预测: {name} 胜出',
    'pred.draw': '预测: 平局',
    'pred.loading': '预测数据加载中...',
    'pred.noData': '暂无预测数据',

    'vote.title': '社区投票',
    'vote.homeWin': '主胜',
    'vote.draw': '平局',
    'vote.awayWin': '客胜',
    'vote.closed': '投票已关闭',
    'vote.loading': '加载投票...',
    'vote.h': '主',
    'vote.d': '平',
    'vote.a': '客',
    'vote.count': '{n} 票',
    'vote.tooFast': '投票过快，请3秒后再试',

    'teams.title': '球队',
    'teams.all': '全部',

    'standings.title': '积分榜',
    'standings.group': 'Group {g}',
    'standings.head.pos': '#',
    'standings.head.team': '球队',
    'standings.head.p': 'P',
    'standings.head.w': 'W',
    'standings.head.d': 'D',
    'standings.head.l': 'L',
    'standings.head.gd': 'GD',
    'standings.head.pts': 'Pts',

    'predictions.title': '预测中心',
    'predictions.desc': '点击比赛查看 AI、统计、社区三种预测方法的详细分析',
    'predictions.loading': '加载预测数据...',

    'conf.medium': '中等',
    'conf.high': '高',
    'conf.low': '低',
    'conf.confidence': '置信度',

    'model.stat': '统计模型',
    'model.ml': 'AI 模型',
    'model.community': '社区预测',
    'model.ensemble': '混合预测',
    'model.statDesc': '基于 ELO 评分 + 泊松分布',
    'model.mlDesc': '大模型 AI 预测（LLM）',
    'model.commDesc': '用户投票聚合',
    'model.ensDesc': '多种方法加权混合',

    'leaderboard.title': '排行榜',
    'leaderboard.desc': '猜中比赛得分，排名越高奖励越多',
    'leaderboard.rules': '计分规则',
    'leaderboard.ruleResult': '猜中胜平负：+3 分',
    'leaderboard.ruleExact': '猜中准确比分：+5 分',
    'leaderboard.ruleDiff': '猜中净胜球（未猜中结果）：+1 分',
    'leaderboard.loading': '加载排行榜...',
    'leaderboard.empty': '暂无数据，等比赛结束后自动计算',
    'leaderboard.player': '玩家',
    'leaderboard.points': '积分',
    'leaderboard.hits': '命中',
    'leaderboard.exact': '精准',
    'leaderboard.streak': '连续',

    'simulator.title': '小组模拟器',
    'simulator.desc': '填写比分，实时查看积分排名',
    'simulator.reset': '重置',
    'simulator.matches': '比赛',
    'simulator.standings': '积分榜',
    'simulator.hint': '绿色行为晋级区（前2名）',

    'comment.title': '球迷观点',
    'comment.placeholder': '说说你的看法...',
    'comment.submit': '发表',
    'comment.empty': '暂无评论，快来第一个发表吧',
    'comment.loading': '加载评论...',
    'comment.sentiment': '预测倾向',

    'predict.title': '比分预测',
    'predict.submit': '提交预测',
    'predict.submitted': '已提交',
    'predict.closed': '比赛已开始，预测关闭',
    'predict.home': '主队进球',
    'predict.away': '客队进球',

    'guest.nickname': '昵称（选填）',
    'guest.save': '保存',
    'guest.saved': '已保存',
  },

  en: {
    'app.title': 'World Cup 2026 Predictor',
    'app.desc': 'AI + Stats + Community Predictions',
    'app.countdown': '{n} days until kickoff',
    'app.footer': 'For reference only. Not for betting.',

    'nav.home': 'Home',
    'nav.matches': 'Matches',
    'nav.teams': 'Teams',
    'nav.predictions': 'Predict',
    'nav.standings': 'Standings',

    'home.ai.title': 'AI Prediction',
    'home.ai.desc': 'LLM-powered multi-dimensional analysis',
    'home.stat.title': 'Statistical Model',
    'home.stat.desc': 'ELO rating + Poisson distribution',
    'home.comm.title': 'Community Votes',
    'home.comm.desc': 'Wisdom of the crowd',
    'home.upcoming': 'Upcoming Matches',
    'home.viewAll': 'View All',

    'matches.title': 'Matches',
    'matches.all': 'All',
    'matches.loading': 'Loading...',
    'match.detail.loading': 'Loading match data...',
    'match.detail.notFound': 'Match not found',
    'match.detail.genPredict': 'Generating predictions...',
    'match.detail.genDesc': 'ELO + Poisson + Community blended calculation',
    'match.detail.closed': 'Match finished. Prediction window closed.',
    'match.detail.liveRefresh': 'Auto-refreshing every 15s',

    'stage.group': 'Group Stage',
    'stage.round_of_32': 'Round of 32',
    'stage.round_of_16': 'Round of 16',
    'stage.quarter_final': 'Quarter-finals',
    'stage.semi_final': 'Semi-finals',
    'stage.third_place': '3rd Place',
    'stage.final': 'Final',

    'status.scheduled': 'Scheduled',
    'status.live': 'LIVE',
    'status.finished': 'Finished',
    'status.vs': 'VS',

    'pred.tab.ensemble': 'Blend',
    'pred.tab.ml': 'AI',
    'pred.tab.stat': 'Stats',
    'pred.tab.community': 'Crowd',
    'pred.score': 'Predicted Score',
    'pred.winner': 'Prediction: {name} wins',
    'pred.draw': 'Prediction: Draw',
    'pred.loading': 'Loading predictions...',
    'pred.noData': 'No prediction data',

    'vote.title': 'Community Vote',
    'vote.homeWin': 'Home Win',
    'vote.draw': 'Draw',
    'vote.awayWin': 'Away Win',
    'vote.closed': 'Voting closed',
    'vote.loading': 'Loading votes...',
    'vote.h': 'H',
    'vote.d': 'D',
    'vote.a': 'A',
    'vote.count': '{n} votes',
    'vote.tooFast': 'Too fast. Wait 3 seconds.',

    'teams.title': 'Teams',
    'teams.all': 'All',

    'standings.title': 'Standings',
    'standings.group': 'Group {g}',
    'standings.head.pos': '#',
    'standings.head.team': 'Team',
    'standings.head.p': 'P',
    'standings.head.w': 'W',
    'standings.head.d': 'D',
    'standings.head.l': 'L',
    'standings.head.gd': 'GD',
    'standings.head.pts': 'Pts',

    'predictions.title': 'Prediction Hub',
    'predictions.desc': 'Click a match to see AI, Statistical, and Community predictions',
    'predictions.loading': 'Loading predictions...',

    'conf.medium': 'Medium',
    'conf.high': 'High',
    'conf.low': 'Low',
    'conf.confidence': 'Confidence',

    'model.stat': 'Statistical',
    'model.ml': 'AI Model',
    'model.community': 'Community',
    'model.ensemble': 'Ensemble',
    'model.statDesc': 'ELO + Poisson distribution',
    'model.mlDesc': 'LLM AI Prediction',
    'model.commDesc': 'Vote aggregation',
    'model.ensDesc': 'Weighted blend',

    'leaderboard.title': 'Leaderboard',
    'leaderboard.desc': 'Score points by predicting match results',
    'leaderboard.rules': 'Scoring Rules',
    'leaderboard.ruleResult': 'Correct result (W/D/L): +3 pts',
    'leaderboard.ruleExact': 'Exact score: +5 pts',
    'leaderboard.ruleDiff': 'Correct goal diff (wrong result): +1 pt',
    'leaderboard.loading': 'Loading leaderboard...',
    'leaderboard.empty': 'No data yet. Scores appear after matches finish.',
    'leaderboard.player': 'Player',
    'leaderboard.points': 'Points',
    'leaderboard.hits': 'Hits',
    'leaderboard.exact': 'Exact',
    'leaderboard.streak': 'Streak',

    'simulator.title': 'Group Simulator',
    'simulator.desc': 'Enter scores to simulate group standings',
    'simulator.reset': 'Reset',
    'simulator.matches': 'Matches',
    'simulator.standings': 'Standings',
    'simulator.hint': 'Green rows = qualification zone (top 2)',

    'comment.title': 'Fan Opinions',
    'comment.placeholder': 'Share your thoughts...',
    'comment.submit': 'Post',
    'comment.empty': 'No comments yet. Be the first!',
    'comment.loading': 'Loading comments...',
    'comment.sentiment': 'Prediction stance',

    'predict.title': 'Score Prediction',
    'predict.submit': 'Submit',
    'predict.submitted': 'Submitted',
    'predict.closed': 'Match started. Predictions closed.',
    'predict.home': 'Home goals',
    'predict.away': 'Away goals',

    'guest.nickname': 'Nickname (optional)',
    'guest.save': 'Save',
    'guest.saved': 'Saved',
  },
};

// ── Context ──

interface LangCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const LangContext = createContext<LangCtx>({
  lang: 'zh',
  setLang: () => {},
  t: (k) => k,
});

export function useT() {
  return useContext(LangContext);
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('lang') as Lang) ?? 'zh';
    }
    return 'zh';
  });

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem('lang', l);
  }, []);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      let text = dict[lang][key] ?? dict.zh[key] ?? key;
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          text = text.replace(`{${k}}`, String(v));
        }
      }
      return text;
    },
    [lang],
  );

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}
