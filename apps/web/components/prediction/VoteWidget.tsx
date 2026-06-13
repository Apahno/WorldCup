'use client';

import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useVotes } from '@/hooks';
import { api } from '@/lib/api-client';
import { getSessionId } from '@/lib/config';

interface VoteWidgetProps {
  matchId: string;
  homeName: string;
  awayName: string;
  isOpen: boolean;
}

export function VoteWidget({ matchId, homeName, awayName, isOpen }: VoteWidgetProps) {
  const { data: tally, isLoading } = useVotes(matchId);
  const [voting, setVoting] = useState(false);
  const queryClient = useQueryClient();

  const handleVote = async (voteType: string) => {
    if (!isOpen || voting) return;
    setVoting(true);
    try {
      await api.castVote({
        matchId,
        sessionId: getSessionId(),
        voteType,
      });
      queryClient.invalidateQueries({ queryKey: ['votes', matchId] });
    } catch (e: any) {
      alert(e.message);
    } finally {
      setVoting(false);
    }
  };

  if (isLoading) return <div className="text-center text-text-muted py-4">加载投票...</div>;

  const total = tally?.totalVotes ?? 0;

  return (
    <div className="bg-surface rounded-lg border border-gray-200 p-5">
      <h3 className="font-bold text-lg mb-4">社区投票</h3>

      {!isOpen && (
        <p className="text-center text-text-muted text-sm py-4">投票已关闭</p>
      )}

      <div className="flex gap-2 mb-4">
        <button
          onClick={() => handleVote('HOME_WIN')}
          disabled={!isOpen}
          className="flex-1 py-3 px-2 rounded-lg border-2 border-success/30 hover:bg-success/10 hover:border-success disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <div className="text-sm font-medium">{homeName}</div>
          <div className="text-xs text-text-muted">主胜</div>
        </button>
        <button
          onClick={() => handleVote('DRAW')}
          disabled={!isOpen}
          className="flex-1 py-3 px-2 rounded-lg border-2 border-accent/30 hover:bg-accent/10 hover:border-accent disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <div className="text-sm font-medium">平局</div>
          <div className="text-xs text-text-muted">平局</div>
        </button>
        <button
          onClick={() => handleVote('AWAY_WIN')}
          disabled={!isOpen}
          className="flex-1 py-3 px-2 rounded-lg border-2 border-danger/30 hover:bg-danger/10 hover:border-danger disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <div className="text-sm font-medium">{awayName}</div>
          <div className="text-xs text-text-muted">客胜</div>
        </button>
      </div>

      {total > 0 && (
        <div>
          <div className="flex h-3 rounded-full overflow-hidden bg-gray-200">
            <div
              className="bg-success transition-all"
              style={{ width: `${(tally.homeWinPct ?? 0) * 100}%` }}
            />
            <div
              className="bg-accent transition-all"
              style={{ width: `${(tally.drawPct ?? 0) * 100}%` }}
            />
            <div
              className="bg-danger transition-all"
              style={{ width: `${(tally.awayWinPct ?? 0) * 100}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-text-muted mt-1">
            <span>主 {((tally.homeWinPct ?? 0) * 100).toFixed(0)}%</span>
            <span>平 {((tally.drawPct ?? 0) * 100).toFixed(0)}%</span>
            <span>客 {((tally.awayWinPct ?? 0) * 100).toFixed(0)}%</span>
          </div>
          <p className="text-center text-xs text-text-muted mt-2">{total} 票</p>
        </div>
      )}
    </div>
  );
}
