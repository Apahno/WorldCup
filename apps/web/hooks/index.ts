'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

export function useMatches(params?: Record<string, string>) {
  return useQuery({
    queryKey: ['matches', params],
    queryFn: () => api.getMatches(params),
  });
}

export function useMatch(id: string) {
  return useQuery({
    queryKey: ['match', id],
    queryFn: () => api.getMatch(id),
  });
}

export function useUpcoming() {
  return useQuery({
    queryKey: ['upcoming'],
    queryFn: () => api.getUpcoming(),
    refetchInterval: 60_000,
  });
}

export function usePredictions(matchId: string) {
  return useQuery({
    queryKey: ['predictions', matchId],
    queryFn: () => api.getPredictions(matchId),
    refetchInterval: 30_000,
  });
}

export function useTeams(group?: string) {
  return useQuery({
    queryKey: ['teams', group],
    queryFn: () => api.getTeams(group),
  });
}

export function useTeam(id: string) {
  return useQuery({
    queryKey: ['team', id],
    queryFn: () => api.getTeam(id),
  });
}

export function useStandings() {
  return useQuery({
    queryKey: ['standings'],
    queryFn: () => api.getStandings(),
    refetchInterval: 60_000,
  });
}

export function useVotes(matchId: string) {
  return useQuery({
    queryKey: ['votes', matchId],
    queryFn: () => api.getVotes(matchId),
    refetchInterval: 15_000,
  });
}
