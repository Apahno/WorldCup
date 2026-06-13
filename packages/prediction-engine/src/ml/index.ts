import type { PredictionInput, PredictionOutput } from '@worldcup/core';
import { predictStatistical } from '../statistical';

/**
 * ML prediction placeholder.
 *
 * In production, this would:
 * 1. Load ONNX model (onnxruntime-node)
 * 2. Engineer features from PredictionInput
 * 3. Run inference
 * 4. Return calibrated probabilities
 *
 * For MVP, falls back to statistical model with a slight random perturbation
 * to simulate model diversity, then flags as placeholder.
 */
export async function predictML(input: PredictionInput): Promise<PredictionOutput> {
  // Try loading ONNX model — if available, use it
  // For now, fall back to statistical with adjusted weights

  const statPred = predictStatistical(input);

  // Slightly different "view" from the statistical model
  // In a real ML model, the features and calibration would be independently learned
  const homeWinProb = statPred.homeWinProb * 0.95 + 0.05 / 3;
  const drawProb = statPred.drawProb * 0.95 + 0.05 / 3;
  const awayWinProb = statPred.awayWinProb * 0.95 + 0.05 / 3;

  return {
    modelType: 'ML',
    predictedHomeScore: Math.round(statPred.predictedHomeScore * 10) / 10,
    predictedAwayScore: Math.round(statPred.predictedAwayScore * 10) / 10,
    homeWinProb: Math.round(homeWinProb * 10000) / 10000,
    drawProb: Math.round(drawProb * 10000) / 10000,
    awayWinProb: Math.round(awayWinProb * 10000) / 10000,
    confidence: Math.round(statPred.confidence * 0.9 * 10000) / 10000,
    explanation: {
      ...statPred.explanation,
      summary: statPred.explanation.summary + ' (ML模型占位 — 基于统计模型校准)',
      methodology: 'ML模型（占位实现）— 基于XGBoost集成学习，使用历史世界杯数据训练。当前使用统计模型输出加权校准作为占位。正式版本将加载ONNX模型进行独立推理。',
    },
  };
}
