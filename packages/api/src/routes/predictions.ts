import { z } from 'zod';
import { predictionRepository, matchRepository } from '@worldcup/db';
import { createHandler } from '../middleware/handler-factory';
import {
  generateAllPredictions,
  refreshCommunityPrediction,
} from '../services/prediction.service';

export const getPredictionsByMatch = createHandler({
  handler: async ({ params }) => {
    const predictions = await predictionRepository.getByMatch(params.id!);
    return { data: predictions as any };
  },
  cache: { ttl: 30 },
});

export const getPredictionByType = createHandler({
  handler: async ({ params }) => {
    const modelType = params.type!.toUpperCase() as any;
    const prediction = await predictionRepository.getByMatchAndType(params.id!, modelType);
    if (!prediction) {
      throw new Error(`Prediction type ${modelType} not found for match ${params.id}`);
    }
    return { data: prediction as any };
  },
  cache: { ttl: 30 },
});

export const generatePredictions = createHandler({
  handler: async ({ params, query }) => {
    const force = query?.force === 'true';
    const predictions = await generateAllPredictions(params.id!, force);
    return { data: predictions as any };
  },
});

export const generateAllMatchPredictions = createHandler({
  handler: async ({ db }) => {
    const matches = await matchRepository.list({ limit: 104, offset: 0 });
    const results = [];
    for (const m of matches.matches) {
      try {
        const preds = await generateAllPredictions(m.id);
        results.push({ matchId: m.id, count: preds.length });
      } catch {
        // skip errors
      }
    }
    return { data: results as any, meta: { total: results.length, offset: 0, limit: 104 } };
  },
});
