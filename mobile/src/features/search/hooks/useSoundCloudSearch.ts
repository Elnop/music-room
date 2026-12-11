import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { queryKeys } from '@/shared/features/query-keys/queryKeys';
import { STALE } from '@/shared/features/query-cache/staleQueryConfig';
import { searchApi } from '@/features/search/searchApi';
import type { SoundCloudTrack } from '@/shared/features/tracks/types/soundcloudTypes';

export function useSoundCloudSearch(query: string) {
	const trimmed = query.trim();
	return useQuery<SoundCloudTrack[], Error>({
		queryKey: queryKeys.search.tracks(trimmed),
		queryFn: () => searchApi.searchTracks(trimmed),
		enabled: trimmed.length > 0,
		staleTime: STALE.none,
		placeholderData: keepPreviousData,
		retry: false,
	});
}
