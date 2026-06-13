'use client';

import { useMatches } from '@/hooks';
import Link from 'next/link';

export default function PredictionsPage() {
  const { data: matches, isLoading } = useMatches({ limit: '48' });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">预测中心</h1>
      <p className="text-text-muted mb-6">
        点击比赛查看 AI、统计、社区三种预测方法的详细分析
      </p>

      {isLoading ? (
        <p className="text-text-muted">加载中...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(matches ?? [])
            .filter((m: any) => m.status !== 'FINISHED')
            .map((m: any) => {
              const pred = m.predictions?.find((p: any) => p.modelType === 'ENSEMBLE');
              return (
                <Link
                  key={m.id}
                  href={`/predictions/${m.id}`}
                  className="bg-surface rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-text-muted">
                      {m.group ? `Group ${m.group}` : m.stage}
                    </span>
                    <span className="text-xs text-text-muted">
                      {new Date(m.matchDate).toLocaleDateString('zh-CN')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{m.homeTeam.name}</span>
                    <span className="text-text-muted mx-2">vs</span>
                    <span className="font-bold">{m.awayTeam.name}</span>
                  </div>
                  {pred && (
                    <div className="mt-3 flex gap-4 text-xs">
                      <span className="text-success">
                        主 {((pred.homeWinProb ?? 0) * 100).toFixed(0)}%
                      </span>
                      <span className="text-accent">
                        平 {((pred.drawProb ?? 0) * 100).toFixed(0)}%
                      </span>
                      <span className="text-danger">
                        客 {((pred.awayWinProb ?? 0) * 100).toFixed(0)}%
                      </span>
                    </div>
                  )}
                </Link>
              );
            })}
        </div>
      )}
    </div>
  );
}
