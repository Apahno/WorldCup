// Statistical prediction (deterministic, always available)
export { predictStatistical } from './statistical';

// ELO utilities
export { eloProbabilities, updateElo, expectedWinProb, getKFactor } from './statistical/elo';

// Poisson utilities
export { poissonScoreMatrix, calcLambdaHome, calcLambdaAway } from './statistical/poisson';

// Community prediction
export { predictCommunity } from './community';

// ML prediction (placeholder for ONNX model)
export { predictML } from './ml';

// Ensemble (blended) prediction
export { ensemblePredict } from './ensemble';
