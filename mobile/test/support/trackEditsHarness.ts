import { QueryObserver } from '@tanstack/react-query';
import type { QueryClient } from '@tanstack/react-query';
import { STALE } from '@/shared/features/query-cache/staleQueryConfig';
import { queryKeys } from '@/shared/features/query-keys/queryKeys';
import type { PlaylistWithTracks } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import { fetchPlaylistById } from '@test-support/mocks/domains/playlists/shared/features/playlist/lib/playlistApi';
import { playlistTrack } from '@test-support/playlistFixtures';

export function startPlaylist(tracksVersion = 10): PlaylistWithTracks {
	return {
		id: 'p',
		name: 'Mix',
		tracksVersion,
		tracks: [playlistTrack('A', 'a'), playlistTrack('B', 'h'), playlistTrack('C', 'p')],
	} as PlaylistWithTracks;
}

export function shownPlaylist(client: QueryClient): PlaylistWithTracks {
	return client.getQueryData<PlaylistWithTracks>(queryKeys.playlists.detail('p'))!;
}

export function trackOrder(client: QueryClient): string[] {
	return shownPlaylist(client).tracks.map((track) => track.id);
}

export function openPlaylist(client: QueryClient): () => void {
	const observer = new QueryObserver(client, {
		queryKey: queryKeys.playlists.detail('p'),
		queryFn: () => fetchPlaylistById('p'),
		staleTime: STALE.long,
		retry: false,
	});
	return observer.subscribe(() => undefined);
}
