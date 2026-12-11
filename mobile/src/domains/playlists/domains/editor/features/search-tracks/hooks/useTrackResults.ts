import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/features/query-keys/queryKeys';
import { STALE } from '@/shared/features/query-cache/staleQueryConfig';
import type { DebouncedText } from '@/domains/playlists/domains/editor/shared/features/debounced-text/debouncedTextTypes';
import { searchTracks } from '@/domains/playlists/domains/editor/features/search-tracks/lib/searchTracks';
import type { TrackResults } from '@/domains/playlists/domains/editor/features/search-tracks/searchTracksTypes';

export function useTrackResults(search: DebouncedText): TrackResults {
	const query = search.settled.trim();
	const found = useQuery({
		queryKey: queryKeys.search.tracks(query),
		queryFn: () => searchTracks(query),
		enabled: query !== '',
		staleTime: STALE.none,
		placeholderData: keepPreviousData,
		retry: false,
	});
	return {
		results: query ? (found.data ?? []) : [],
		isLoading: found.isFetching || search.pending,
	};
}
