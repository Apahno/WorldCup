import type { MatchStage } from '../types';

interface SeedMatch {
  homeTeam: string;
  awayTeam: string;
  stage: MatchStage;
  group: string | null;
  date: string;
  stadium: string;
}

// ⚠️ PLACEHOLDER DATA — 模拟赛程，非真实比赛
// 48-team format: 12 groups of 4, top 2 + 8 best 3rd advance to round of 32
// 104 total matches
// Real match data is synced from Football-Data.org API
export const MATCH_SCHEDULE: SeedMatch[] = [
  // ===== Group A =====
  { homeTeam: 'USA', awayTeam: 'KSA', stage: 'group', group: 'A', date: '2026-06-11T15:00:00Z', stadium: 'MetLife Stadium, East Rutherford' },
  { homeTeam: 'MEX', awayTeam: 'FRA', stage: 'group', group: 'A', date: '2026-06-11T20:00:00Z', stadium: 'Estadio Azteca, Mexico City' },
  { homeTeam: 'USA', awayTeam: 'MEX', stage: 'group', group: 'A', date: '2026-06-16T15:00:00Z', stadium: 'SoFi Stadium, Los Angeles' },
  { homeTeam: 'FRA', awayTeam: 'KSA', stage: 'group', group: 'A', date: '2026-06-16T20:00:00Z', stadium: 'AT&T Stadium, Arlington' },
  { homeTeam: 'FRA', awayTeam: 'USA', stage: 'group', group: 'A', date: '2026-06-21T15:00:00Z', stadium: 'Arrowhead Stadium, Kansas City' },
  { homeTeam: 'KSA', awayTeam: 'MEX', stage: 'group', group: 'A', date: '2026-06-21T15:00:00Z', stadium: 'NRG Stadium, Houston' },

  // ===== Group B =====
  { homeTeam: 'ARG', awayTeam: 'SEN', stage: 'group', group: 'B', date: '2026-06-12T15:00:00Z', stadium: 'MetLife Stadium, East Rutherford' },
  { homeTeam: 'NED', awayTeam: 'KOR', stage: 'group', group: 'B', date: '2026-06-12T20:00:00Z', stadium: 'Levi\'s Stadium, Santa Clara' },
  { homeTeam: 'ARG', awayTeam: 'NED', stage: 'group', group: 'B', date: '2026-06-17T15:00:00Z', stadium: 'SoFi Stadium, Los Angeles' },
  { homeTeam: 'KOR', awayTeam: 'SEN', stage: 'group', group: 'B', date: '2026-06-17T20:00:00Z', stadium: 'Mercedes-Benz Stadium, Atlanta' },
  { homeTeam: 'KOR', awayTeam: 'ARG', stage: 'group', group: 'B', date: '2026-06-22T15:00:00Z', stadium: 'Gillette Stadium, Foxborough' },
  { homeTeam: 'SEN', awayTeam: 'NED', stage: 'group', group: 'B', date: '2026-06-22T15:00:00Z', stadium: 'Lincoln Financial Field, Philadelphia' },

  // ===== Group C =====
  { homeTeam: 'BRA', awayTeam: 'MAR', stage: 'group', group: 'C', date: '2026-06-13T15:00:00Z', stadium: 'Estadio Azteca, Mexico City' },
  { homeTeam: 'GER', awayTeam: 'JPN', stage: 'group', group: 'C', date: '2026-06-13T20:00:00Z', stadium: 'AT&T Stadium, Arlington' },
  { homeTeam: 'BRA', awayTeam: 'GER', stage: 'group', group: 'C', date: '2026-06-18T15:00:00Z', stadium: 'MetLife Stadium, East Rutherford' },
  { homeTeam: 'JPN', awayTeam: 'MAR', stage: 'group', group: 'C', date: '2026-06-18T20:00:00Z', stadium: 'BC Place, Vancouver' },
  { homeTeam: 'JPN', awayTeam: 'BRA', stage: 'group', group: 'C', date: '2026-06-23T15:00:00Z', stadium: 'BMO Field, Toronto' },
  { homeTeam: 'MAR', awayTeam: 'GER', stage: 'group', group: 'C', date: '2026-06-23T15:00:00Z', stadium: 'Hard Rock Stadium, Miami' },

  // ===== Group D =====
  { homeTeam: 'ENG', awayTeam: 'EGY', stage: 'group', group: 'D', date: '2026-06-12T18:00:00Z', stadium: 'Arrowhead Stadium, Kansas City' },
  { homeTeam: 'ESP', awayTeam: 'IRN', stage: 'group', group: 'D', date: '2026-06-13T18:00:00Z', stadium: 'SoFi Stadium, Los Angeles' },
  { homeTeam: 'ENG', awayTeam: 'ESP', stage: 'group', group: 'D', date: '2026-06-17T18:00:00Z', stadium: 'AT&T Stadium, Arlington' },
  { homeTeam: 'IRN', awayTeam: 'EGY', stage: 'group', group: 'D', date: '2026-06-18T18:00:00Z', stadium: 'Gillette Stadium, Foxborough' },
  { homeTeam: 'IRN', awayTeam: 'ENG', stage: 'group', group: 'D', date: '2026-06-22T18:00:00Z', stadium: 'BC Place, Vancouver' },
  { homeTeam: 'EGY', awayTeam: 'ESP', stage: 'group', group: 'D', date: '2026-06-22T18:00:00Z', stadium: 'Mercedes-Benz Stadium, Atlanta' },

  // ===== Group E =====
  { homeTeam: 'POR', awayTeam: 'CAN', stage: 'group', group: 'E', date: '2026-06-14T12:00:00Z', stadium: 'BMO Field, Toronto' },
  { homeTeam: 'URU', awayTeam: 'CRO', stage: 'group', group: 'E', date: '2026-06-14T18:00:00Z', stadium: 'Hard Rock Stadium, Miami' },
  { homeTeam: 'POR', awayTeam: 'URU', stage: 'group', group: 'E', date: '2026-06-19T15:00:00Z', stadium: 'MetLife Stadium, East Rutherford' },
  { homeTeam: 'CRO', awayTeam: 'CAN', stage: 'group', group: 'E', date: '2026-06-19T20:00:00Z', stadium: 'Lincoln Financial Field, Philadelphia' },
  { homeTeam: 'CRO', awayTeam: 'POR', stage: 'group', group: 'E', date: '2026-06-23T20:00:00Z', stadium: 'NRG Stadium, Houston' },
  { homeTeam: 'CAN', awayTeam: 'URU', stage: 'group', group: 'E', date: '2026-06-23T20:00:00Z', stadium: 'BC Place, Vancouver' },

  // ===== Group F =====
  { homeTeam: 'ITA', awayTeam: 'NZL', stage: 'group', group: 'F', date: '2026-06-14T15:00:00Z', stadium: 'Estadio Azteca, Mexico City' },
  { homeTeam: 'BEL', awayTeam: 'COL', stage: 'group', group: 'F', date: '2026-06-14T20:00:00Z', stadium: 'Levi\'s Stadium, Santa Clara' },
  { homeTeam: 'ITA', awayTeam: 'BEL', stage: 'group', group: 'F', date: '2026-06-19T15:00:00Z', stadium: 'SoFi Stadium, Los Angeles' },
  { homeTeam: 'COL', awayTeam: 'NZL', stage: 'group', group: 'F', date: '2026-06-19T20:00:00Z', stadium: 'AT&T Stadium, Arlington' },
  { homeTeam: 'COL', awayTeam: 'ITA', stage: 'group', group: 'F', date: '2026-06-24T15:00:00Z', stadium: 'Hard Rock Stadium, Miami' },
  { homeTeam: 'NZL', awayTeam: 'BEL', stage: 'group', group: 'F', date: '2026-06-24T15:00:00Z', stadium: 'BMO Field, Toronto' },

  // ===== Group G =====
  { homeTeam: 'DEN', awayTeam: 'QAT', stage: 'group', group: 'G', date: '2026-06-15T15:00:00Z', stadium: 'MetLife Stadium, East Rutherford' },
  { homeTeam: 'SUI', awayTeam: 'NGA', stage: 'group', group: 'G', date: '2026-06-15T20:00:00Z', stadium: 'Estadio Azteca, Mexico City' },
  { homeTeam: 'DEN', awayTeam: 'SUI', stage: 'group', group: 'G', date: '2026-06-20T15:00:00Z', stadium: 'Arrowhead Stadium, Kansas City' },
  { homeTeam: 'NGA', awayTeam: 'QAT', stage: 'group', group: 'G', date: '2026-06-20T20:00:00Z', stadium: 'NRG Stadium, Houston' },
  { homeTeam: 'NGA', awayTeam: 'DEN', stage: 'group', group: 'G', date: '2026-06-24T20:00:00Z', stadium: 'Levi\'s Stadium, Santa Clara' },
  { homeTeam: 'QAT', awayTeam: 'SUI', stage: 'group', group: 'G', date: '2026-06-24T20:00:00Z', stadium: 'Gillette Stadium, Foxborough' },

  // ===== Group H =====
  { homeTeam: 'AUT', awayTeam: 'AUS', stage: 'group', group: 'H', date: '2026-06-15T18:00:00Z', stadium: 'Mercedes-Benz Stadium, Atlanta' },
  { homeTeam: 'CHI', awayTeam: 'CIV', stage: 'group', group: 'H', date: '2026-06-16T18:00:00Z', stadium: 'Lincoln Financial Field, Philadelphia' },
  { homeTeam: 'AUT', awayTeam: 'CHI', stage: 'group', group: 'H', date: '2026-06-20T18:00:00Z', stadium: 'BC Place, Vancouver' },
  { homeTeam: 'CIV', awayTeam: 'AUS', stage: 'group', group: 'H', date: '2026-06-21T18:00:00Z', stadium: 'BMO Field, Toronto' },
  { homeTeam: 'CIV', awayTeam: 'AUT', stage: 'group', group: 'H', date: '2026-06-25T15:00:00Z', stadium: 'MetLife Stadium, East Rutherford' },
  { homeTeam: 'AUS', awayTeam: 'CHI', stage: 'group', group: 'H', date: '2026-06-25T15:00:00Z', stadium: 'Estadio Azteca, Mexico City' },

  // ===== Group I =====
  { homeTeam: 'SRB', awayTeam: 'PAN', stage: 'group', group: 'I', date: '2026-06-16T18:00:00Z', stadium: 'SoFi Stadium, Los Angeles' },
  { homeTeam: 'SWE', awayTeam: 'TUN', stage: 'group', group: 'I', date: '2026-06-17T18:00:00Z', stadium: 'Hard Rock Stadium, Miami' },
  { homeTeam: 'SRB', awayTeam: 'SWE', stage: 'group', group: 'I', date: '2026-06-21T15:00:00Z', stadium: 'Arrowhead Stadium, Kansas City' },
  { homeTeam: 'TUN', awayTeam: 'PAN', stage: 'group', group: 'I', date: '2026-06-21T20:00:00Z', stadium: 'Lincoln Financial Field, Philadelphia' },
  { homeTeam: 'TUN', awayTeam: 'SRB', stage: 'group', group: 'I', date: '2026-06-25T20:00:00Z', stadium: 'Levi\'s Stadium, Santa Clara' },
  { homeTeam: 'PAN', awayTeam: 'SWE', stage: 'group', group: 'I', date: '2026-06-25T20:00:00Z', stadium: 'Mercedes-Benz Stadium, Atlanta' },

  // ===== Group J =====
  { homeTeam: 'UKR', awayTeam: 'IRQ', stage: 'group', group: 'J', date: '2026-06-17T18:00:00Z', stadium: 'NRG Stadium, Houston' },
  { homeTeam: 'POL', awayTeam: 'CMR', stage: 'group', group: 'J', date: '2026-06-18T18:00:00Z', stadium: 'Gillette Stadium, Foxborough' },
  { homeTeam: 'UKR', awayTeam: 'POL', stage: 'group', group: 'J', date: '2026-06-22T15:00:00Z', stadium: 'Hard Rock Stadium, Miami' },
  { homeTeam: 'CMR', awayTeam: 'IRQ', stage: 'group', group: 'J', date: '2026-06-22T20:00:00Z', stadium: 'SoFi Stadium, Los Angeles' },
  { homeTeam: 'CMR', awayTeam: 'UKR', stage: 'group', group: 'J', date: '2026-06-26T15:00:00Z', stadium: 'AT&T Stadium, Arlington' },
  { homeTeam: 'IRQ', awayTeam: 'POL', stage: 'group', group: 'J', date: '2026-06-26T15:00:00Z', stadium: 'MetLife Stadium, East Rutherford' },

  // ===== Group K =====
  { homeTeam: 'NOR', awayTeam: 'CRC', stage: 'group', group: 'K', date: '2026-06-18T18:00:00Z', stadium: 'BMO Field, Toronto' },
  { homeTeam: 'TUR', awayTeam: 'ALG', stage: 'group', group: 'K', date: '2026-06-19T18:00:00Z', stadium: 'BC Place, Vancouver' },
  { homeTeam: 'NOR', awayTeam: 'TUR', stage: 'group', group: 'K', date: '2026-06-23T15:00:00Z', stadium: 'Arrowhead Stadium, Kansas City' },
  { homeTeam: 'ALG', awayTeam: 'CRC', stage: 'group', group: 'K', date: '2026-06-23T20:00:00Z', stadium: 'NRG Stadium, Houston' },
  { homeTeam: 'ALG', awayTeam: 'NOR', stage: 'group', group: 'K', date: '2026-06-26T20:00:00Z', stadium: 'Levi\'s Stadium, Santa Clara' },
  { homeTeam: 'CRC', awayTeam: 'TUR', stage: 'group', group: 'K', date: '2026-06-26T20:00:00Z', stadium: 'Mercedes-Benz Stadium, Atlanta' },

  // ===== Group L =====
  { homeTeam: 'PAR', awayTeam: 'CHN', stage: 'group', group: 'L', date: '2026-06-19T18:00:00Z', stadium: 'Estadio Azteca, Mexico City' },
  { homeTeam: 'GRE', awayTeam: 'GHA', stage: 'group', group: 'L', date: '2026-06-20T18:00:00Z', stadium: 'Lincoln Financial Field, Philadelphia' },
  { homeTeam: 'PAR', awayTeam: 'GRE', stage: 'group', group: 'L', date: '2026-06-24T15:00:00Z', stadium: 'Gillette Stadium, Foxborough' },
  { homeTeam: 'GHA', awayTeam: 'CHN', stage: 'group', group: 'L', date: '2026-06-24T20:00:00Z', stadium: 'SoFi Stadium, Los Angeles' },
  { homeTeam: 'GHA', awayTeam: 'PAR', stage: 'group', group: 'L', date: '2026-06-27T15:00:00Z', stadium: 'BMO Field, Toronto' },
  { homeTeam: 'CHN', awayTeam: 'GRE', stage: 'group', group: 'L', date: '2026-06-27T15:00:00Z', stadium: 'BC Place, Vancouver' },

  // ===== Round of 32 (placeholder pairings) =====
  { homeTeam: '???', awayTeam: '???', stage: 'round_of_16', group: null, date: '2026-06-29T00:00:00Z', stadium: 'TBD' },
  // ... filled dynamically after group stage
];
