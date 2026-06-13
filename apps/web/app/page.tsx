'use client';

import { useUpcoming } from '@/hooks';
import { MatchCard } from '@/components/match/MatchCard';
import Link from 'next/link';

export default function HomePage() {
  const { data: matches, isLoading } = useUpcoming();

  const daysUntil = Math.ceil(
    (new Date('2026-06-11T15:00:00Z').getTime() - Date.now()) / 86400000,
  );

  return (
    <div>
      {/* Hero */}
      <section className="text-center py-12">
        <h1 className="text-4xl font-extrabold mb-2">🏆 World Cup 2026</h1>
        <p className="text-xl text-text-muted mb-4">AI + 统计 + 社区，全方位世界杯预测</p>
        <div className="inline-block bg-primary text-white px-6 py-3 rounded-lg text-lg font-bold">
          距开幕还有 {daysUntil > 0 ? daysUntil : 0} 天
        </div>
      </section>

      {/* Methodology overview */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        {[
          { icon: '🤖', title: 'AI 预测', desc: 'XGBoost 集成学习，分析历史数据与球队特征' },
          { icon: '📊', title: '统计模型', desc: 'ELO 评分 + 泊松分布，透明可解释' },
          { icon: '👥', title: '社区投票', desc: '汇聚球迷智慧，群体预测力量' },
        ].map((m) => (
          <div key={m.title} className="bg-surface rounded-lg border border-gray-200 p-6 text-center">
            <div className="text-3xl mb-2">{m.icon}</div>
            <h3 className="font-bold mb-1">{m.title}</h3>
            <p className="text-sm text-text-muted">{m.desc}</p>
          </div>
        ))}
      </section>

      {/* Upcoming matches */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">即将进行的比赛</h2>
          <Link href="/matches" className="text-primary text-sm hover:underline">查看全部 →</Link>
        </div>
        {isLoading ? (
          <p className="text-text-muted">加载中...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(matches ?? []).slice(0, 6).map((m: any) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
