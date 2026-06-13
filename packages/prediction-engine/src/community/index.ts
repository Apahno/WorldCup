import type { PredictionOutput, PredictionInput, VoteTally } from '@worldcup/core';
import { clamp } from '@worldcup/core';
import { predictStatistical } from '../statistical';

/**
 * Community prediction: converts vote tally into probabilities + predicted scores.
 * Anchors score predictions on the statistical model, adjusted by sentiment.
 */
export function predictCommunity(
  tally: VoteTally,
  statisticalPrediction?: PredictionOutput,
  input?: PredictionInput,
): PredictionOutput {
  const { totalVotes, homeWinPct, drawPct, awayWinPct } = tally;

  // If no votes, return uniform or fallback to statistical
  if (totalVotes === 0) {
    if (statisticalPrediction) {
      return {
        ...statisticalPrediction,
        modelType: 'COMMUNITY',
        confidence: 0.05, // very low confidence
        explanation: {
          summary: '暂无社区投票数据，显示统计模型预测结果作为参考',
          factors: [],
          methodology: '社区投票聚合（0票）',
          confidenceBreakdown: {
            dataQuality: 0,
            modelConsensus: 0,
            historicalAccuracy: 0,
          },
        },
      };
    }
    return {
      modelType: 'COMMUNITY',
      predictedHomeScore: 1.0,
      predictedAwayScore: 1.0,
      homeWinProb: 0.33,
      drawProb: 0.33,
      awayWinProb: 0.33,
      confidence: 0,
      explanation: {
        summary: '暂无社区投票数据',
        factors: [],
        methodology: '社区投票聚合（0票）',
        confidenceBreakdown: { dataQuality: 0, modelConsensus: 0, historicalAccuracy: 0 },
      },
    };
  }

  // 1. Probabilities directly from vote distribution
  const homeWinProb = homeWinPct;
  const drawProb = drawPct;
  const awayWinProb = awayWinPct;

  // 2. Predicted scores: anchor on statistical model, adjust by sentiment
  let predictedHomeScore = 1.0;
  let predictedAwayScore = 1.0;

  if (statisticalPrediction || input) {
    const statPred = statisticalPrediction ?? (input ? predictStatistical(input) : null);
    if (statPred) {
      const sentimentBias = (homeWinPct - awayWinPct) * 0.5; // ±0.5 goal max
      predictedHomeScore = clamp(statPred.predictedHomeScore + sentimentBias, 0, 7);
      predictedAwayScore = clamp(statPred.predictedAwayScore - sentimentBias, 0, 7);
    }
  }

  // 3. Confidence based on vote count (saturates at 1000 votes)
  const voteConfidence = clamp(totalVotes / 1000, 0, 0.8);
  // Bonus for clear consensus
  const maxPct = Math.max(homeWinPct, drawPct, awayWinPct);
  const consensusBonus = (maxPct - 0.33) * 0.4; // +0.27 max
  const confidence = clamp(voteConfidence + consensusBonus, 0, 1);

  return {
    modelType: 'COMMUNITY',
    predictedHomeScore: Math.round(predictedHomeScore * 10) / 10,
    predictedAwayScore: Math.round(predictedAwayScore * 10) / 10,
    homeWinProb: Math.round(homeWinProb * 10000) / 10000,
    drawProb: Math.round(drawProb * 10000) / 10000,
    awayWinProb: Math.round(awayWinProb * 10000) / 10000,
    confidence: Math.round(confidence * 10000) / 10000,
    explanation: {
      summary: `基于 ${totalVotes} 票社区投票。${(maxPct * 100).toFixed(1)}% 支持${maxPct === homeWinPct ? '主胜' : maxPct === awayWinPct ? '客胜' : '平局'}`,
      factors: [
        {
          name: '总投票数',
          value: totalVotes,
          impact: totalVotes > 100 ? 'positive' : 'neutral',
          description: `${totalVotes} 人参与投票`,
        },
        {
          name: '主胜比例',
          value: homeWinPct,
          impact: homeWinPct > 0.5 ? 'positive' : 'neutral',
          description: `${(homeWinPct * 100).toFixed(1)}% 预测主胜`,
        },
        {
          name: '平局比例',
          value: drawPct,
          impact: 'neutral',
          description: `${(drawPct * 100).toFixed(1)}% 预测平局`,
        },
        {
          name: '客胜比例',
          value: awayWinPct,
          impact: awayWinPct > 0.5 ? 'positive' : 'neutral',
          description: `${(awayWinPct * 100).toFixed(1)}% 预测客胜`,
        },
      ],
      methodology: '社区投票聚合 — 投票比例直接映射为概率，置信度基于投票数量和共识度',
      confidenceBreakdown: {
        dataQuality: voteConfidence,
        modelConsensus: consensusBonus,
        historicalAccuracy: 0.5,
      },
    },
  };
}
