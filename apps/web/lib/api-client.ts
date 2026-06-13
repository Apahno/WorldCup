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

  // Admin
  generatePredictions(matchId: string) {
    return request<any>(`/admin/predictions/generate`, {
      method: 'POST',
      body: JSON.stringify({ matchId }),
    });
  },
};
