'use client';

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

const MODEL_LABELS: Record<string, string> = {
  STATISTICAL: '统计模型',
  ML: 'AI 模型',
  COMMUNITY: '社区预测',
  ENSEMBLE: '混合预测',
};

const MODEL_DESC: Record<string, string> = {
  STATISTICAL: '基于 ELO 评分 + 泊松分布',
  ML: '机器学习模型（XGBoost）',
  COMMUNITY: '用户投票聚合',
  ENSEMBLE: '三种方法加权混合',
};

export function PredictionCard({ prediction, homeName, awayName }: PredictionCardProps) {
  const { homeWinProb, drawProb, awayWinProb, confidence } = prediction;

  const winnerName =
    (homeWinProb ?? 0) > (drawProb ?? 0) && (homeWinProb ?? 0) > (awayWinProb ?? 0)
      ? homeName
      : (awayWinProb ?? 0) > (drawProb ?? 0)
        ? awayName
        : '平局';

  return (
    <div className="bg-surface rounded-lg border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-lg">{MODEL_LABELS[prediction.modelType] ?? prediction.modelType}</h3>
          <p className="text-xs text-text-muted">{MODEL_DESC[prediction.modelType] ?? ''}</p>
        </div>
        {confidence != null && (
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">{(confidence * 100).toFixed(0)}%</div>
            <div className="text-xs text-text-muted">置信度</div>
          </div>
        )}
      </div>

      {/* Score prediction */}
      <div className="text-center mb-4 py-3 bg-gray-50 rounded-lg">
        <span className="text-3xl font-bold">{prediction.predictedHomeScore.toFixed(1)}</span>
        <span className="text-xl text-text-muted mx-2">-</span>
        <span className="text-3xl font-bold">{prediction.predictedAwayScore.toFixed(1)}</span>
        <p className="text-sm text-text-muted mt-1">预测比分</p>
      </div>

      {/* Probability bars */}
      <div className="space-y-2">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>{homeName} 胜</span>
            <span className="font-medium">{((homeWinProb ?? 0) * 100).toFixed(1)}%</span>
          </div>
          <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-success rounded-full transition-all"
              style={{ width: `${(homeWinProb ?? 0) * 100}%` }}
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>平局</span>
            <span className="font-medium">{((drawProb ?? 0) * 100).toFixed(1)}%</span>
          </div>
          <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-accent rounded-full transition-all"
              style={{ width: `${(drawProb ?? 0) * 100}%` }}
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>{awayName} 胜</span>
            <span className="font-medium">{((awayWinProb ?? 0) * 100).toFixed(1)}%</span>
          </div>
          <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-danger rounded-full transition-all"
              style={{ width: `${(awayWinProb ?? 0) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-3 text-center text-sm font-medium text-primary">
        预测: {winnerName} 胜出
      </div>
    </div>
  );
}
