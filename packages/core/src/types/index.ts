// ---- Enums / Union types ----

export type MatchStage =
  | 'group'
  | 'round_of_32'
  | 'round_of_16'
  | 'quarter_final'
  | 'semi_final'
  | 'third_place'
  | 'final';

export type MatchStatus = 'SCHEDULED' | 'LIVE' | 'FINISHED' | 'POSTPONED';

export type ModelType = 'ML' | 'STATISTICAL' | 'COMMUNITY' | 'ENSEMBLE';

export type VoteType = 'HOME_WIN' | 'DRAW' | 'AWAY_WIN';

export type GameResult = 'HOME' | 'AWAY' | 'DRAW';

export type PlayerPosition = 'GK' | 'DEF' | 'MID' | 'FWD';

// ---- Team ----

export interface Team {
  id: string;
  fifaCode: string;   // "BRA", "FRA"
  name: string;
  flagUrl: string | null;
  group: string | null;
  eloRating: number;
  eloUpdatedAt: string;
}

export interface TeamStats {
  id: string;
  teamId: string;
  matchesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
}

export interface Player {
  id: string;
  teamId: string;
  name: string;
  position: PlayerPosition | null;
  number: number | null;
}

// ---- Match ----

export interface Match {
  id: string;
  externalId: number | null;
  homeTeamId: string;
  awayTeamId: string;
  homeTeam?: Team;
  awayTeam?: Team;
  stage: MatchStage;
  group: string | null;
  matchDate: string;
  stadium: string | null;
  status: MatchStatus;
  homeScore: number | null;
  awayScore: number | null;
  homePenalties: number | null;
  awayPenalties: number | null;
  winner: GameResult | null;
}

// ---- Prediction ----

export interface Prediction {
  id: string;
  matchId: string;
  modelType: ModelType;
  predictedHomeScore: number;
  predictedAwayScore: number;
  homeWinProb: number | null;
  drawProb: number | null;
  awayWinProb: number | null;
  confidence: number | null;
  methodology: string | null;
  features: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PredictionExplanation {
  summary: string;
  factors: PredictionFactor[];
  methodology: string;
  confidenceBreakdown: {
    dataQuality: number;
    modelConsensus: number;
    historicalAccuracy: number;
  };
}

export interface PredictionFactor {
  name: string;
  value: number;
  impact: 'positive' | 'negative' | 'neutral';
  description: string;
}

// ---- Vote ----

export interface Vote {
  id: string;
  matchId: string;
  userId: string | null;
  sessionId: string | null;
  voteType: VoteType;
  createdAt: string;
}

export interface VoteTally {
  matchId: string;
  totalVotes: number;
  homeWinCount: number;
  drawCount: number;
  awayWinCount: number;
  homeWinPct: number;
  drawPct: number;
  awayWinPct: number;
}

// ---- Standing ----

export interface Standing {
  id: string;
  group: string;
  position: number;
  teamId: string;
  team?: Team;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDiff: number;
  points: number;
}

// ---- User (future) ----

export interface User {
  id: string;
  username: string;
  email: string | null;
  createdAt: string;
}

export interface UserPrediction {
  id: string;
  userId: string;
  matchId: string;
  predictedHomeScore: number;
  predictedAwayScore: number;
  points: number | null;
  createdAt: string;
}

// ---- API types ----

export interface ApiResponse<T> {
  data: T;
  meta?: {
    total: number;
    offset?: number;
    limit?: number;
  };
}

export interface ApiError {
  error: {
    code: string;
    message: string;
  };
}

export interface MatchFilter {
  stage?: MatchStage;
  group?: string;
  date?: string;
  status?: MatchStatus;
  limit?: number;
  offset?: number;
}

export interface PredictionInput {
  homeTeam: Team;
  awayTeam: Team;
  homeStats: TeamStats | null;
  awayStats: TeamStats | null;
  stage: MatchStage;
  isNeutralVenue: boolean;
  // Enrichment data (optional — added by data pipeline)
  homeFifaRank?: number | null;
  awayFifaRank?: number | null;
  homeRecentForm?: string | null;   // e.g. "W W D L W"
  awayRecentForm?: string | null;
  homeLast5Goals?: string | null;  // e.g. "8GF 3GA"
  awayLast5Goals?: string | null;
  headToHead?: string | null;      // e.g. "3 meetings: teamA 2W 1D 0L"
}

export interface PredictionOutput {
  modelType: ModelType;
  predictedHomeScore: number;
  predictedAwayScore: number;
  homeWinProb: number;
  drawProb: number;
  awayWinProb: number;
  confidence: number;
  explanation: PredictionExplanation;
}
