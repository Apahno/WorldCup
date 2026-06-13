'use client';

import { useParams } from 'next/navigation';
import { useMatch, usePredictions } from '@/hooks';
import { PredictionCard } from '@/components/prediction/PredictionCard';
import { VoteWidget } from '@/components/prediction/VoteWidget';
import { useState, useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';

const TABS = [
  { key: 'ENSEMBLE', label: '混合' },
  { key: 'ML', label: 'AI' },
  { key: 'STATISTICAL', label: '统计' },
  { key: 'COMMUNITY', label: '社区' },
];

export default function MatchDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: match, isLoading } = useMatch(id);
  const { data: predictions } = usePredictions(id);
  const [tab, setTab] = useState('ENSEMBLE');
  const [generating, setGenerating] = useState(false);
  const queryClient = useQueryClient();

  const isLive = match?.status === 'LIVE';
  const isOpen = match?.status === 'SCHEDULED' || isLive;

  // Auto-generate predictions if none exist
  const generateIfNeeded = useCallback(async () => {
    if (!id || generating) return;
    if (predictions && predictions.length > 0) return;

    setGenerating(true);
    try {
      await fetch(`/api/matches/${id}/predictions`, { method: 'POST' });
      queryClient.invalidateQueries({ queryKey: ['predictions', id] });
    } catch {
      // retry silently
    } finally {
      setGenerating(false);
    }
  }, [id, predictions, generating, queryClient]);

  useEffect(() => {
    if (!isLoading && match) {
      generateIfNeeded();
    }
  }, [isLoading, match, generateIfNeeded]);

  // Auto-refresh during live matches
  useEffect(() => {
    if (!isLive) return;
    const interval = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: ['predictions', id] });
      queryClient.invalidateQueries({ queryKey: ['votes', id] });
      queryClient.invalidateQueries({ queryKey: ['match', id] });
    }, 15_000);
    return () => clearInterval(interval);
  }, [isLive, id, queryClient]);

  // Sync live data from API
  useEffect(() => {
    // Try to sync on page load
    fetch('/api/admin/sync', { method: 'GET' }).catch(() => {});
  }, [id]);

  if (isLoading) return <p className="text-text-muted p-8 text-center">加载比赛数据...</p>;
  if (!match) return <p className="text-danger p-8 text-center">比赛未找到</p>;

  const currentPred = predictions?.find((p: any) => p.modelType === tab);
  const isFinished = match.status === 'FINISHED';
  const date = new Date(match.matchDate);

  return (
    <div>
      {/* Match header */}
      <div className="bg-surface rounded-lg border border-gray-200 p-6 mb-6 text-center">
        <div className="text-sm text-text-muted mb-2">
          {match.group ? `Group ${match.group} · ` : ''}
          {match.stage === 'group' ? '小组赛' :
           match.stage === 'round_of_16' ? '十六强' :
           match.stage === 'quarter_final' ? '四分之一决赛' :
           match.stage === 'semi_final' ? '半决赛' :
           match.stage === 'third_place' ? '三四名决赛' :
           match.stage === 'final' ? '决赛' : match.stage}
          {' · '}{date.toLocaleDateString('zh-CN')}{' '}
          {date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
          {match.stadium && ` · ${match.stadium}`}
        </div>

        <div className="flex items-center justify-center gap-8 my-6">
          <div className="flex-1 text-right">
            <p className="text-2xl font-bold">{match.homeTeam?.name}</p>
            <p className="text-text-muted text-sm">
              {match.homeTeam?.fifaCode} · ELO {match.homeTeam?.eloRating?.toFixed(0)}
            </p>
          </div>
          <div className="text-center">
            {isFinished || match.homeScore != null ? (
              <span className="text-4xl font-extrabold">
                {match.homeScore} - {match.awayScore}
              </span>
            ) : (
              <span className="text-3xl text-text-muted font-bold">VS</span>
            )}
          </div>
          <div className="flex-1 text-left">
            <p className="text-2xl font-bold">{match.awayTeam?.name}</p>
            <p className="text-text-muted text-sm">
              {match.awayTeam?.fifaCode} · ELO {match.awayTeam?.eloRating?.toFixed(0)}
            </p>
          </div>
        </div>

        <span
          className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${
            isLive
              ? 'bg-danger text-white animate-pulse'
              : isFinished
                ? 'bg-gray-200 text-text-muted'
                : 'bg-primary/10 text-primary'
          }`}
        >
          {isLive ? '🔴 LIVE' : isFinished ? '已结束' : '未开始'}
        </span>
      </div>

      {/* Tabs + prediction */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="flex gap-2 mb-4">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  tab === t.key
                    ? 'bg-primary text-white'
                    : 'bg-surface border border-gray-200 hover:bg-gray-50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {generating || (!currentPred && !isFinished) ? (
            <div className="bg-surface rounded-lg border border-gray-200 p-6 text-center text-text-muted">
              <div className="animate-pulse">
                {generating ? '正在生成预测...' : '预测数据加载中...'}
              </div>
              <p className="text-xs mt-2">ELO评分 + 泊松分布 + 社区投票混合计算</p>
            </div>
          ) : currentPred ? (
            <PredictionCard
              prediction={currentPred}
              homeName={match.homeTeam?.name ?? '主队'}
              awayName={match.awayTeam?.name ?? '客队'}
            />
          ) : isFinished ? (
            <div className="bg-surface rounded-lg border border-gray-200 p-6 text-center text-text-muted">
              比赛已结束，预测窗口关闭
            </div>
          ) : null}

          {/* Live score indicator */}
          {isLive && (
            <div className="mt-4 text-center">
              <span className="inline-block bg-danger/10 text-danger text-xs font-medium px-3 py-1 rounded-full animate-pulse">
                实时数据每15秒自动刷新
              </span>
            </div>
          )}
        </div>

        <div>
          <VoteWidget
            matchId={id}
            homeName={match.homeTeam?.name ?? '主队'}
            awayName={match.awayTeam?.name ?? '客队'}
            isOpen={isOpen}
          />
        </div>
      </div>
    </div>
  );
}
