const BASE_URL = '/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: res.statusText } }));
    throw new Error(err?.error?.message ?? `HTTP ${res.status}`);
  }
  const json = await res.json();
  return json.data;
}

export const api = {
  // Matches
  getMatches(params?: Record<string, string>) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any[]>(`/matches${qs}`);
  },
  getMatch(id: string) {
    return request<any>(`/matches/${id}`);
  },
  getUpcoming() {
    return request<any[]>('/matches/upcoming');
  },
  getLive() {
    return request<any[]>('/matches/live');
  },

  // Predictions
  getPredictions(matchId: string) {
    return request<any[]>(`/matches/${matchId}/predictions`);
  },

  // Teams
  getTeams(group?: string) {
    const qs = group ? `?group=${group}` : '';
    return request<any[]>(`/teams${qs}`);
  },
  getTeam(id: string) {
    return request<any>(`/teams/${id}`);
  },

  // Standings
  getStandings() {
    return request<any[]>('/standings');
  },
  getStandingsByGroup(group: string) {
    return request<any[]>(`/standings/${group}`);
  },

  // Votes
  getVotes(matchId: string) {
    return request<any>(`/votes/${matchId}`);
  },
  castVote(data: { matchId: string; sessionId?: string; voteType: string }) {
    return request<any>('/votes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // User Predictions
  getUserPredictions(sessionId: string) {
    return request<any[]>(`/user-predictions?sessionId=${encodeURIComponent(sessionId)}`);
  },
  submitUserPrediction(data: { matchId: string; sessionId: string; nickname?: string; predictedHomeScore: number; predictedAwayScore: number }) {
    return request<any>('/user-predictions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Comments
  getComments(matchId: string, limit = 20) {
    return request<any[]>(`/comments?matchId=${matchId}&limit=${limit}`);
  },
  postComment(data: { matchId: string; sessionId: string; nickname?: string; content: string; stance?: string | null }) {
    return request<any>('/comments', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Leaderboard
  getLeaderboard(limit = 50) {
    return request<any[]>(`/leaderboard?limit=${limit}`);
  },

  // Admin
  generatePredictions(matchId: string) {
    return request<any>(`/admin/predictions/generate`, {
      method: 'POST',
      body: JSON.stringify({ matchId }),
    });
  },
};
