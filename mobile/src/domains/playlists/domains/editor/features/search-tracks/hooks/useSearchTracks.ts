import type { PlaybackActions } from '@/shared/features/playback/types/playbackActionsTypes';
import { useDebouncedText } from '@/domains/playlists/domains/editor/shared/features/debounced-text/useDebouncedText';
import { useTrackResults } from '@/domains/playlists/domains/editor/features/search-tracks/hooks/useTrackResults';
import { usePlaylistAdds } from '@/domains/playlists/domains/editor/features/search-tracks/hooks/usePlaylistAdds';
import { useResultActions } from '@/domains/playlists/domains/editor/features/search-tracks/hooks/useResultActions';
import type { SearchTracks } from '@/domains/playlists/domains/editor/features/search-tracks/searchTracksTypes';

export function useSearchTracks(playlistId: string, playback: PlaybackActions): SearchTracks {
	const search = useDebouncedText();
	return {
		search,
		...useTrackResults(search),
		...usePlaylistAdds(playlistId),
		...useResultActions(playback),
	};
}
