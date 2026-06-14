'use client';

import { useParams } from 'next/navigation';
import { useMatch, usePredictions } from '@/hooks';
import { PredictionCard } from '@/components/prediction/PredictionCard';
import { VoteWidget } from '@/components/prediction/VoteWidget';
import { useState, useEffect, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useT, teamName, FlagImg } from '@/lib/i18n';
import { getSessionId, getNickname, setNickname, getDisplayName } from '@/lib/config';
import { api } from '@/lib/api-client';

const TABS = [
  { key: 'ENSEMBLE', tKey: 'pred.tab.ensemble' },
  { key: 'ML', tKey: 'pred.tab.ml' },
  { key: 'STATISTICAL', tKey: 'pred.tab.stat' },
  { key: 'COMMUNITY', tKey: 'pred.tab.community' },
];

export default function MatchDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: match, isLoading } = useMatch(id);
  const { data: predictions } = usePredictions(id);
  const [tab, setTab] = useState('ENSEMBLE');
  const [generating, setGenerating] = useState(false);
  const queryClient = useQueryClient();
  const { t, lang } = useT();

  // ── Nickname state ──
  const [nickname, setNicknameState] = useState('');
  useEffect(() => {
    setNicknameState(getNickname());
  }, []);

  const saveNickname = () => {
    setNickname(nickname);
  };

  // ── User prediction state ──
  const [predHome, setPredHome] = useState('');
  const [predAway, setPredAway] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const sessionId = typeof window !== 'undefined' ? getSessionId() : '';

  const { data: userPredictions } = useQuery({
    queryKey: ['user-predictions', sessionId],
    queryFn: () => api.getUserPredictions(sessionId),
    enabled: !!sessionId,
  });

  const existingPred = userPredictions?.find((p: any) => p.matchId === id);

  // ── Comments state ──
  const [commentText, setCommentText] = useState('');
  const [commentStance, setCommentStance] = useState<string | null>(null);
  const [postingComment, setPostingComment] = useState(false);

  const { data: comments, refetch: refetchComments } = useQuery({
    queryKey: ['comments', id],
    queryFn: () => api.getComments(id),
  });

  const isLive = match?.status === 'LIVE';
  const isOpen = match?.status === 'SCHEDULED' || isLive;
  const isFinished = match?.status === 'FINISHED';

  const stageKey = `stage.${match?.stage ?? 'group'}`;

  const generateIfNeeded = useCallback(async () => {
    if (!id || generating) return;
    if (predictions && predictions.length > 0) return;
    setGenerating(true);
    try {
      await fetch(`/api/matches/${id}/predictions`, { method: 'POST' });
      queryClient.invalidateQueries({ queryKey: ['predictions', id] });
    } catch { /* retry silently */ }
    finally { setGenerating(false); }
  }, [id, predictions, generating, queryClient]);

  useEffect(() => {
    if (!isLoading && match) generateIfNeeded();
  }, [isLoading, match, generateIfNeeded]);

  useEffect(() => {
    if (!isLive) return;
    const interval = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: ['predictions', id] });
      queryClient.invalidateQueries({ queryKey: ['votes', id] });
      queryClient.invalidateQueries({ queryKey: ['match', id] });
    }, 15_000);
    return () => clearInterval(interval);
  }, [isLive, id, queryClient]);

  // Submit user prediction
  const submitPrediction = async () => {
    if (!isOpen || submitting) return;
    const h = parseInt(predHome);
    const a = parseInt(predAway);
    if (isNaN(h) || isNaN(a) || h < 0 || a < 0) return;

    setSubmitting(true);
    try {
      await api.submitUserPrediction({
        matchId: id,
        sessionId,
        nickname: nickname || undefined,
        predictedHomeScore: h,
        predictedAwayScore: a,
      });
      queryClient.invalidateQueries({ queryKey: ['user-predictions', sessionId] });
      setPredHome('');
      setPredAway('');
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Submit comment
  const submitComment = async () => {
    if (!commentText.trim() || postingComment) return;
    setPostingComment(true);
    try {
      await api.postComment({
        matchId: id,
        sessionId,
        nickname: nickname || undefined,
        content: commentText.trim(),
        stance: commentStance,
      });
      setCommentText('');
      setCommentStance(null);
      refetchComments();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setPostingComment(false);
    }
  };

  if (isLoading) return <p className="text-text-muted p-8 text-center">{t('match.detail.loading')}</p>;
  if (!match) return <p className="text-danger p-8 text-center">{t('match.detail.notFound')}</p>;

  const currentPred = predictions?.find((p: any) => p.modelType === tab);
  const date = new Date(match.matchDate);

  return (
    <div>
      {/* Match header */}
      <div className="bg-surface rounded-lg border border-gray-200 p-6 mb-6 text-center">
        <div className="text-sm text-text-muted mb-2">
          {match.group ? `${t('standings.group', { g: match.group })} · ` : ''}
          {t(stageKey)}
          {' · '}{date.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US')}{' '}
          {date.toLocaleTimeString(lang === 'zh' ? 'zh-CN' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
          {match.stadium && ` · ${match.stadium}`}
        </div>

        <div className="flex items-center justify-center gap-8 my-6">
          <div className="flex-1 text-right">
            <p className="text-2xl font-bold"><FlagImg fifaCode={match.homeTeam?.fifaCode ?? ''} /> {teamName(match.homeTeam?.fifaCode ?? '', lang)}</p>
            <p className="text-text-muted text-sm">{match.homeTeam?.fifaCode} · ELO {match.homeTeam?.eloRating?.toFixed(0)}</p>
          </div>
          <div className="text-center">
            {isFinished || match.homeScore != null ? (
              <span className="text-4xl font-extrabold">{match.homeScore} - {match.awayScore}</span>
            ) : (
              <span className="text-3xl text-text-muted font-bold">{t('status.vs')}</span>
            )}
          </div>
          <div className="flex-1 text-left">
            <p className="text-2xl font-bold"><FlagImg fifaCode={match.awayTeam?.fifaCode ?? ''} /> {teamName(match.awayTeam?.fifaCode ?? '', lang)}</p>
            <p className="text-text-muted text-sm">{match.awayTeam?.fifaCode} · ELO {match.awayTeam?.eloRating?.toFixed(0)}</p>
          </div>
        </div>

        <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${
          isLive ? 'bg-danger text-white animate-pulse'
            : isFinished ? 'bg-gray-200 text-text-muted'
            : 'bg-primary/10 text-primary'
        }`}>
          {isLive ? `🔴 ${t('status.live')}` : isFinished ? t('status.finished') : t('status.scheduled')}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {/* Prediction tabs */}
          <div className="flex gap-2 mb-4">
            {TABS.map((tb) => (
              <button key={tb.key} onClick={() => setTab(tb.key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  tab === tb.key ? 'bg-primary text-white' : 'bg-surface border border-gray-200 hover:bg-gray-50'
                }`}>
                {t(tb.tKey)}
              </button>
            ))}
          </div>

          {/* Prediction card */}
          {generating || (!currentPred && !isFinished) ? (
            <div className="bg-surface rounded-lg border border-gray-200 p-6 text-center text-text-muted">
              <div className="animate-pulse">{t(generating ? 'match.detail.genPredict' : 'pred.loading')}</div>
              <p className="text-xs mt-2">{t('match.detail.genDesc')}</p>
            </div>
          ) : currentPred ? (
            <PredictionCard prediction={currentPred} homeName={teamName(match.homeTeam?.fifaCode ?? '', lang)} awayName={teamName(match.awayTeam?.fifaCode ?? '', lang)} />
          ) : isFinished ? (
            <div className="bg-surface rounded-lg border border-gray-200 p-6 text-center text-text-muted">
              {t('match.detail.closed')}
            </div>
          ) : null}

          {isLive && (
            <div className="mt-4 text-center">
              <span className="inline-block bg-danger/10 text-danger text-xs font-medium px-3 py-1 rounded-full animate-pulse">
                {t('match.detail.liveRefresh')}
              </span>
            </div>
          )}

          {/* User score prediction */}
          <div className="mt-6 bg-surface rounded-lg border border-gray-200 p-5">
            <h3 className="font-bold text-lg mb-3">⚽ {t('predict.title')}</h3>
            {existingPred ? (
              <p className="text-text-muted text-sm">
                ✅ {t('predict.submitted')}: {existingPred.predictedHomeScore} - {existingPred.predictedAwayScore}
              </p>
            ) : !isOpen ? (
              <p className="text-text-muted text-sm">{t('predict.closed')}</p>
            ) : (
              <div className="space-y-3">
                {/* Nickname */}
                <div className="flex items-center gap-2">
                  <input type="text" placeholder={t('guest.nickname')}
                    className="flex-1 px-3 py-1.5 border border-gray-300 rounded text-sm"
                    value={nickname}
                    onChange={e => setNicknameState(e.target.value)}
                    onBlur={saveNickname}
                    maxLength={20} />
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium"><FlagImg fifaCode={match.homeTeam?.fifaCode ?? ''} /> {t('predict.home')}</span>
                  <input type="number" min="0" max="99"
                    className="w-16 h-9 text-center border border-gray-300 rounded"
                    value={predHome}
                    onChange={e => setPredHome(e.target.value)}
                    placeholder="0" />
                  <span className="text-text-muted">-</span>
                  <input type="number" min="0" max="99"
                    className="w-16 h-9 text-center border border-gray-300 rounded"
                    value={predAway}
                    onChange={e => setPredAway(e.target.value)}
                    placeholder="0" />
                  <span className="text-sm font-medium">{t('predict.away')} <FlagImg fifaCode={match.awayTeam?.fifaCode ?? ''} /></span>
                  <button onClick={submitPrediction} disabled={submitting}
                    className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 disabled:opacity-50">
                    {t('predict.submit')}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Comments */}
          <div className="mt-6 bg-surface rounded-lg border border-gray-200 p-5">
            <h3 className="font-bold text-lg mb-3">💬 {t('comment.title')}</h3>

            {/* Comment input */}
            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2">
                <input type="text" placeholder={t('guest.nickname')}
                  className="px-3 py-1.5 border border-gray-300 rounded text-sm w-40"
                  value={nickname}
                  onChange={e => setNicknameState(e.target.value)}
                  onBlur={saveNickname}
                  maxLength={20} />
                <select className="px-2 py-1.5 border border-gray-300 rounded text-sm"
                  value={commentStance ?? ''}
                  onChange={e => setCommentStance(e.target.value || null)}>
                  <option value="">{t('comment.sentiment')}: -</option>
                  <option value="HOME_WIN">🏠 {t('vote.homeWin')}</option>
                  <option value="DRAW">🤝 {t('vote.draw')}</option>
                  <option value="AWAY_WIN">✈️ {t('vote.awayWin')}</option>
                </select>
              </div>
              <div className="flex gap-2">
                <textarea
                  className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm resize-none"
                  rows={2}
                  placeholder={t('comment.placeholder')}
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  maxLength={500} />
                <button onClick={submitComment} disabled={postingComment || !commentText.trim()}
                  className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 disabled:opacity-50 self-end">
                  {t('comment.submit')}
                </button>
              </div>
            </div>

            {/* Comment list */}
            {!comments || comments.length === 0 ? (
              <p className="text-text-muted text-sm text-center py-4">{t('comment.empty')}</p>
            ) : (
              <div className="space-y-3">
                {comments.map((c: any) => (
                  <div key={c.id} className="border-t border-gray-100 pt-3">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">{c.displayName}</span>
                      {c.stance && (
                        <span className="text-xs px-1.5 py-0.5 rounded bg-gray-100 text-text-muted">
                          {c.stance === 'HOME_WIN' ? '🏠' : c.stance === 'DRAW' ? '🤝' : '✈️'}
                        </span>
                      )}
                      <span className="text-xs text-text-muted">
                        {new Date(c.createdAt).toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US')}
                      </span>
                    </div>
                    <p className="text-sm">{c.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar: vote widget */}
        <div>
          <VoteWidget matchId={id} homeName={teamName(match.homeTeam?.fifaCode ?? '', lang)} awayName={teamName(match.awayTeam?.fifaCode ?? '', lang)} isOpen={isOpen} />
        </div>
      </div>
    </div>
  );
}
