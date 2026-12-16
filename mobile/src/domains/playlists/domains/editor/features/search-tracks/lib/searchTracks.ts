import { apiRequest } from '@/shared/features/backend/lib/apiRequest';
import type {
	SoundCloudSearchResult,
	SoundCloudTrack,
} from '@/shared/features/tracks/types/soundcloudTypes';

export async function searchTracks(query: string, limit = 20): Promise<SoundCloudTrack[]> {
	const params = new URLSearchParams({ q: query, limit: limit.toString() });
	const data = await apiRequest<SoundCloudSearchResult>(
		`/api/soundcloud/search?${params.toString()}`,
	);
	return data.collection || [];
}
