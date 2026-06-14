import type { PredictionInput, PredictionOutput } from '@worldcup/core';
import { predictStatistical } from '../statistical';

/**
 * Multi-Model LLM Prediction Engine
 *
 * Supports N models across multiple providers (Anthropic / OpenAI compatible).
 * Each model independently predicts, results averaged for final ML output.
 *
 * ENV configuration:
 *   LLM_API_KEY=xxx                    # API key for primary provider
 *   LLM_BASE_URL=https://...           # Base URL (auto-detect Anthropic vs OpenAI)
 *   LLM_MODELS=model-a,model-b         # Comma-separated model names
 *
 *   LLM2_API_KEY=xxx                   # Optional: second provider
 *   LLM2_BASE_URL=https://...
 *   LLM2_MODELS=model-c
 *
 * Auto-detection:
 *   - URL contains "anthropic" → uses x-api-key auth + /v1/messages endpoint
 *   - Otherwise → uses Bearer auth + /chat/completions endpoint
 */

// ── Provider config ──

interface ProviderConfig {
  apiKey: string;
  baseUrl: string;
  models: string[];
  apiType: 'anthropic' | 'openai';
}

function getProviders(): ProviderConfig[] {
  const providers: ProviderConfig[] = [];
  if (typeof process === 'undefined') return providers;

  for (const prefix of ['LLM', 'LLM2', 'LLM3']) {
    const apiKey = process.env[`${prefix}_API_KEY`];
    const baseUrl = process.env[`${prefix}_BASE_URL`];
    const models = process.env[`${prefix}_MODELS`];
    if (apiKey && baseUrl && models) {
      const apiType = baseUrl.toLowerCase().includes('anthropic') ? 'anthropic' : 'openai';
      providers.push({
        apiKey,
        baseUrl: baseUrl.replace(/\/+$/, ''),
        models: models.split(',').map(m => m.trim()).filter(Boolean),
        apiType,
      });
    }
  }

  // Fallback: single-model legacy config
  if (providers.length === 0) {
    const key = process.env.LLM_API_KEY;
    const url = process.env.LLM_BASE_URL;
    const model = process.env.LLM_MODEL;
    if (key && url && model) {
      providers.push({
        apiKey: key,
        baseUrl: url.replace(/\/+$/, ''),
        models: [model],
        apiType: url.toLowerCase().includes('anthropic') ? 'anthropic' : 'openai',
      });
    }
  }

  return providers;
}

// ── Prompt builder ──

function buildPrompt(input: PredictionInput): string {
  const { homeTeam, awayTeam, homeStats, awayStats, stage, isNeutralVenue,
    homeFifaRank, awayFifaRank, homeRecentForm, awayRecentForm,
    homeLast5Goals, awayLast5Goals, headToHead } = input;
  const eloDiff = homeTeam.eloRating - awayTeam.eloRating;
  const favorite = eloDiff > 0 ? homeTeam.name : awayTeam.name;

  const lines: string[] = [
    `You are a World Cup match prediction expert. Analyze this match using ALL provided data and predict the outcome.`,
    ``,
    `Match: ${homeTeam.name} vs ${awayTeam.name}`,
    `Stage: ${stage} | Venue: ${isNeutralVenue ? 'Neutral' : 'Home: ' + homeTeam.name}`,
    ``,
    `--- Team Profiles ---`,
    `${homeTeam.name}: Code=${homeTeam.fifaCode}, ELO=${homeTeam.eloRating.toFixed(0)}${homeFifaRank ? `, FIFA Ranking=#${homeFifaRank}` : ''}`,
    `${awayTeam.name}: Code=${awayTeam.fifaCode}, ELO=${awayTeam.eloRating.toFixed(0)}${awayFifaRank ? `, FIFA Ranking=#${awayFifaRank}` : ''}`,
    `ELO gap: ${Math.abs(eloDiff).toFixed(0)} — ${favorite} favored`,
    ``,
  ];

  if (homeRecentForm) {
    lines.push(`--- Recent Form ---`);
    lines.push(`${homeTeam.name} (last 5): ${homeRecentForm}${homeLast5Goals ? `, ${homeLast5Goals}` : ''}`);
    lines.push(`${awayTeam.name} (last 5): ${awayRecentForm}${awayLast5Goals ? `, ${awayLast5Goals}` : ''}`);
  } else if (homeStats && awayStats) {
    lines.push(`--- Season Stats ---`);
    lines.push(`${homeTeam.name}: ${homeStats.wins}W ${homeStats.draws}D ${homeStats.losses}L, GF ${homeStats.goalsFor} GA ${homeStats.goalsAgainst}`);
    lines.push(`${awayTeam.name}: ${awayStats.wins}W ${awayStats.draws}D ${awayStats.losses}L, GF ${awayStats.goalsFor} GA ${awayStats.goalsAgainst}`);
  }

  if (headToHead) {
    lines.push(``);
    lines.push(`--- Head-to-Head ---`);
    lines.push(headToHead);
  }

  lines.push(``);
  lines.push(`Respond with ONLY a JSON object (no markdown):`);
  lines.push(`{`);
  lines.push(`  "homeWinProb": <0-1>, "drawProb": <0-1>, "awayWinProb": <0-1>,`);
  lines.push(`  "predictedHomeScore": <number>, "predictedAwayScore": <number>,`);
  lines.push(`  "confidence": <0-1>, "reasoning": "<1 sentence in Chinese>"`);
  lines.push(`}`);

  return lines.join('\n');
}

// ── LLM call (multi-format) ──

interface LLMResult {
  homeWinProb: number;
  drawProb: number;
  awayWinProb: number;
  predictedHomeScore: number;
  predictedAwayScore: number;
  confidence: number;
  reasoning: string;
  modelName: string;
}

async function callOneModel(
  provider: ProviderConfig,
  model: string,
  prompt: string,
): Promise<LLMResult | null> {
  const isAnthropic = provider.apiType === 'anthropic';

  try {
    const endpoint = isAnthropic
      ? `${provider.baseUrl}/v1/messages`
      : `${provider.baseUrl}/chat/completions`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (isAnthropic) {
      headers['x-api-key'] = provider.apiKey;
    } else {
      headers['Authorization'] = `Bearer ${provider.apiKey}`;
    }

    const body = isAnthropic
      ? {
          model,
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 300,
          temperature: 0.3,
        }
      : {
          model,
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 300,
          temperature: 0.3,
        };

    const res = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      console.warn(`[ml-llm] ${model} API error ${res.status}`);
      return null;
    }

    const data = await res.json();

    // Parse response by format
    const content = isAnthropic
      ? (data.content?.[0]?.text ?? '')
      : (data.choices?.[0]?.message?.content ?? '');

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.warn(`[ml-llm] ${model} no JSON in response`);
      return null;
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return {
      homeWinProb: Math.max(0, Math.min(1, parsed.homeWinProb ?? 0.33)),
      drawProb: Math.max(0, Math.min(1, parsed.drawProb ?? 0.33)),
      awayWinProb: Math.max(0, Math.min(1, parsed.awayWinProb ?? 0.33)),
      predictedHomeScore: Math.max(0, parsed.predictedHomeScore ?? 1),
      predictedAwayScore: Math.max(0, parsed.predictedAwayScore ?? 1),
      confidence: Math.max(0, Math.min(1, parsed.confidence ?? 0.5)),
      reasoning: parsed.reasoning ?? `${model}预测`,
      modelName: model,
    };
  } catch (err) {
    console.warn(`[ml-llm] ${model} request failed:`, err);
    return null;
  }
}

async function callAllModels(prompt: string): Promise<LLMResult[]> {
  const providers = getProviders();
  if (providers.length === 0) return [];

  // Fan out all models across all providers in parallel
  const calls: Promise<LLMResult | null>[] = [];
  for (const provider of providers) {
    for (const model of provider.models) {
      calls.push(callOneModel(provider, model, prompt));
    }
  }

  const results = await Promise.all(calls);
  const valid = results.filter((r): r is LLMResult => r !== null);
  console.log(`[ml-llm] ${valid.length}/${calls.length} models succeeded`);
  return valid;
}

// ── Aggregate ──

function aggregateResults(results: LLMResult[]): {
  homeWinProb: number;
  drawProb: number;
  awayWinProb: number;
  predictedHomeScore: number;
  predictedAwayScore: number;
  confidence: number;
  reasoningSummary: string;
} {
  const n = results.length;
  let homeProb = 0, drawProb = 0, awayProb = 0, homeScore = 0, awayScore = 0, conf = 0;

  const modelNames: string[] = [];

  for (const r of results) {
    homeProb += r.homeWinProb;
    drawProb += r.drawProb;
    awayProb += r.awayWinProb;
    homeScore += r.predictedHomeScore;
    awayScore += r.predictedAwayScore;
    conf += r.confidence;
    modelNames.push(r.modelName);
  }

  // Higher confidence when more models agree
  const probSpread = Math.max(homeProb / n, drawProb / n, awayProb / n) - 0.33;
  const agreementBoost = Math.min(0.2, probSpread * 0.5);

  return {
    homeWinProb: homeProb / n,
    drawProb: drawProb / n,
    awayWinProb: awayProb / n,
    predictedHomeScore: homeScore / n,
    predictedAwayScore: awayScore / n,
    confidence: Math.min(1, conf / n + agreementBoost),
    reasoningSummary: `${n}模型综合：${modelNames.join(', ')}`,
  };
}

// ── Public API ──

export async function predictML(input: PredictionInput): Promise<PredictionOutput> {
  const prompt = buildPrompt(input);
  const results = await callAllModels(prompt);

  if (results.length > 0) {
    const agg = aggregateResults(results);

    return {
      modelType: 'ML',
      predictedHomeScore: Math.round(agg.predictedHomeScore * 10) / 10,
      predictedAwayScore: Math.round(agg.predictedAwayScore * 10) / 10,
      homeWinProb: Math.round(agg.homeWinProb * 10000) / 10000,
      drawProb: Math.round(agg.drawProb * 10000) / 10000,
      awayWinProb: Math.round(agg.awayWinProb * 10000) / 10000,
      confidence: Math.round(agg.confidence * 10000) / 10000,
      explanation: {
        summary: agg.reasoningSummary,
        factors: results.map(r => ({
          name: r.modelName,
          value: r.confidence,
          impact: r.confidence > 0.5 ? ('positive' as const) : ('neutral' as const),
          description: r.reasoning,
        })),
        methodology: `多模型LLM集成预测 — ${results.length}个模型独立分析后加权平均`,
        confidenceBreakdown: {
          dataQuality: 0.8,
          modelConsensus: results.length > 1 ? 0.75 : 0.6,
          historicalAccuracy: 0.65,
        },
      },
    };
  }

  // Fallback: no API key configured
  const statPred = predictStatistical(input);
  return {
    ...statPred,
    modelType: 'ML',
    confidence: Math.round(statPred.confidence * 0.85 * 10000) / 10000,
    explanation: {
      ...statPred.explanation,
      summary: statPred.explanation.summary + '（未配置LLM_API_KEY，使用统计模型替代）',
      methodology: '统计模型回退 — 设置LLM_API_KEY和LLM_MODELS环境变量启用多模型LLM预测',
      confidenceBreakdown: {
        dataQuality: 0.5,
        modelConsensus: 0.4,
        historicalAccuracy: 0.5,
      },
    },
  };
}
