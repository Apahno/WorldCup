import type { PredictionOutput } from '@worldcup/core';
import { clamp } from '@worldcup/core';

interface EnsembleWeights {
  statistical: number;
  ml: number;
  community: number;
}

/**
 * Calculate dynamic weights based on context.
 */
function getWeights(
  statConfidence: number,
  mlAvailable: boolean,
  commVoteCount: number,
  hoursToKickoff: number,
): EnsembleWeights {
  // Start with default weights
  const weights: EnsembleWeights = { statistical: 0.35, ml: 0.40, community: 0.25 };

  // If no ML model, redistribute to statistical
  if (!mlAvailable) {
    weights.statistical += weights.ml * 0.6;
    weights.community += weights.ml * 0.4;
    weights.ml = 0;
  }

  // Low community votes → reduce community weight
  if (commVoteCount < 50) {
    const reduction = weights.community * 0.5 * (1 - commVoteCount / 50);
    weights.community -= reduction;
    const boost = reduction / 2;
    weights.statistical += boost;
    if (mlAvailable) weights.ml += boost;
  }

  // Close to kickoff → community sentiment more valuable
  if (hoursToKickoff < 2 && commVoteCount >= 50) {
    weights.community = clamp(weights.community + 0.1, 0, 0.5);
    weights.statistical -= 0.05;
    if (mlAvailable) weights.ml -= 0.05;
  }

  // Normalize
  const total = weights.statistical + weights.ml + weights.community;
  if (total > 0) {
    weights.statistical /= total;
    weights.ml /= total;
    weights.community /= total;
  }

  return weights;
}

/**
 * Blend multiple prediction methods into an ensemble prediction.
 */
export function ensemblePredict(
  predictions: {
    statistical?: PredictionOutput;
    ml?: PredictionOutput;
    community?: PredictionOutput;
  },
  meta: {
    mlAvailable: boolean;
    commVoteCount: number;
    hoursToKickoff: number;
  },
): PredictionOutput {
  const { statistical, ml, community } = predictions;
  const weights = getWeights(
    statistical?.confidence ?? 0.5,
    meta.mlAvailable,
    meta.commVoteCount,
    meta.hoursToKickoff,
  );

  // Weighted average of probabilities and scores
  let homeWinProb = 0;
  let drawProb = 0;
  let awayWinProb = 0;
  let predictedHomeScore = 0;
  let predictedAwayScore = 0;
  let confidence = 0;
  let totalWeight = 0;

  const allPreds: Array<{ pred: PredictionOutput; weight: number; name: string }> = [];
  if (statistical) allPreds.push({ pred: statistical, weight: weights.statistical, name: '统计模型' });
  if (ml) allPreds.push({ pred: ml, weight: weights.ml, name: 'AI模型' });
  if (community) allPreds.push({ pred: community, weight: weights.community, name: '社区预测' });

  for (const { pred, weight } of allPreds) {
    homeWinProb += pred.homeWinProb * weight;
    drawProb += pred.drawProb * weight;
    awayWinProb += pred.awayWinProb * weight;
    predictedHomeScore += pred.predictedHomeScore * weight;
    predictedAwayScore += pred.predictedAwayScore * weight;
    confidence += pred.confidence * weight;
    totalWeight += weight;
  }

  if (totalWeight > 0) {
    homeWinProb /= totalWeight;
    drawProb /= totalWeight;
    awayWinProb /= totalWeight;
    predictedHomeScore /= totalWeight;
    predictedAwayScore /= totalWeight;
    confidence /= totalWeight;
  }

  // Discrepancy check: do methods disagree?
  const allHomeProbs = allPreds.map((p) => p.pred.homeWinProb);
  const maxDiscrepancy = Math.max(...allHomeProbs) - Math.min(...allHomeProbs);
  const isLowConsensus = maxDiscrepancy > 0.2;

  // Consensus bonus/penalty
  if (isLowConsensus) {
    confidence *= 0.85; // reduce confidence when methods disagree
  }

  const winnerName =
    homeWinProb > drawProb && homeWinProb > awayWinProb ? '主胜'
    : awayWinProb > drawProb ? '客胜'
    : '平局';

  return {
    modelType: 'ENSEMBLE',
    predictedHomeScore: Math.round(predictedHomeScore * 10) / 10,
    predictedAwayScore: Math.round(predictedAwayScore * 10) / 10,
    homeWinProb: Math.round(homeWinProb * 10000) / 10000,
    drawProb: Math.round(drawProb * 10000) / 10000,
    awayWinProb: Math.round(awayWinProb * 10000) / 10000,
    confidence: Math.round(clamp(confidence, 0, 1) * 10000) / 10000,
    explanation: {
      summary: `综合 ${allPreds.length} 种预测方法，加权混合结果倾向${winnerName}（置信度${((isLowConsensus ? confidence / 0.85 : confidence) * 100).toFixed(1)}%）${isLowConsensus ? '。注意：不同方法间存在较大分歧' : ''}`,
      factors: allPreds.map((p) => ({
        name: `${p.name}权重`,
        value: p.weight,
        impact: p.weight > 0.3 ? 'positive' : 'neutral' as const,
        description: `${p.name}在混合模型中占比${(p.weight * 100).toFixed(0)}%`,
      })),
      methodology: `加权混合模型 — 统计${(weights.statistical * 100).toFixed(0)}% + AI${(weights.ml * 100).toFixed(0)}% + 社区${(weights.community * 100).toFixed(0)}%`,
      confidenceBreakdown: {
        dataQuality: 0.8,
        modelConsensus: isLowConsensus ? 0.4 : 0.8,
        historicalAccuracy: 0.7,
      },
    },
  };
}
