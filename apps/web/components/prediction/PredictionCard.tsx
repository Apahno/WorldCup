'use client';

import { useT } from '@/lib/i18n';

interface PredictionCardProps {
  prediction: {
    modelType: string;
    predictedHomeScore: number;
    predictedAwayScore: number;
    homeWinProb: number | null;
    drawProb: number | null;
    awayWinProb: number | null;
    confidence: number | null;
    methodology: string | null;
  };
  homeName: string;
  awayName: string;
}

const MODEL_KEY: Record<string, string> = {
  STATISTICAL: 'model.stat',
  ML: 'model.ml',
  COMMUNITY: 'model.community',
  ENSEMBLE: 'model.ensemble',
};

const MODEL_DESC_KEY: Record<string, string> = {
  STATISTICAL: 'model.statDesc',
  ML: 'model.mlDesc',
  COMMUNITY: 'model.commDesc',
  ENSEMBLE: 'model.ensDesc',
};

export function PredictionCard({ prediction, homeName, awayName }: PredictionCardProps) {
  const { t } = useT();
  const { homeWinProb, drawProb, awayWinProb, confidence } = prediction;

  const isDraw = (drawProb ?? 0) > (homeWinProb ?? 0) && (drawProb ?? 0) > (awayWinProb ?? 0);
  const winnerName = isDraw ? '' : (homeWinProb ?? 0) > (awayWinProb ?? 0) ? homeName : awayName;

  return (
    <div className="bg-surface rounded-lg border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-lg">{t(MODEL_KEY[prediction.modelType] ?? prediction.modelType)}</h3>
          <p className="text-xs text-text-muted">{t(MODEL_DESC_KEY[prediction.modelType] ?? '')}</p>
        </div>
        {confidence != null && (
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">{(confidence * 100).toFixed(0)}%</div>
            <div className="text-xs text-text-muted">{t('conf.confidence')}</div>
          </div>
        )}
      </div>

      <div className="text-center mb-4 py-3 bg-gray-50 rounded-lg">
        <span className="text-3xl font-bold">{prediction.predictedHomeScore.toFixed(1)}</span>
        <span className="text-xl text-text-muted mx-2">-</span>
        <span className="text-3xl font-bold">{prediction.predictedAwayScore.toFixed(1)}</span>
        <p className="text-sm text-text-muted mt-1">{t('pred.score')}</p>
      </div>

      <div className="space-y-2">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>{homeName}</span>
            <span className="font-medium">{((homeWinProb ?? 0) * 100).toFixed(1)}%</span>
          </div>
          <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-success rounded-full transition-all"
              style={{ width: `${(homeWinProb ?? 0) * 100}%` }} />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>{t('vote.draw')}</span>
            <span className="font-medium">{((drawProb ?? 0) * 100).toFixed(1)}%</span>
          </div>
          <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-accent rounded-full transition-all"
              style={{ width: `${(drawProb ?? 0) * 100}%` }} />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>{awayName}</span>
            <span className="font-medium">{((awayWinProb ?? 0) * 100).toFixed(1)}%</span>
          </div>
          <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-danger rounded-full transition-all"
              style={{ width: `${(awayWinProb ?? 0) * 100}%` }} />
          </div>
        </div>
      </div>

      <div className="mt-3 text-center text-sm font-medium text-primary">
        {isDraw ? t('pred.draw') : t('pred.winner', { name: winnerName })}
      </div>
    </div>
  );
}
