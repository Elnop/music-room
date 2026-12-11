import { apiRequest } from '@/shared/features/backend/lib/apiRequest';
import type { UserSummary } from '@/features/playlists/shared/features/playlist/playlistTypes';

export function getFriends(): Promise<UserSummary[]> {
	return apiRequest<UserSummary[]>('/api/friends', { method: 'GET' });
}

export function getUserProfile(userId: string): Promise<UserSummary> {
	return apiRequest<UserSummary>(`/api/profile/${userId}`, { method: 'GET' });
}

export function searchUsers(query: string, limit = 20): Promise<UserSummary[]> {
	const params = new URLSearchParams({ q: query, limit: limit.toString() });
	return apiRequest<UserSummary[]>(`/api/profile/search?${params.toString()}`, { method: 'GET' });
}
