import type { QueryClient } from '@tanstack/react-query';
import { createTestQueryClient } from '@test-support/createTestQueryClient';
import { queryKeys } from '@/shared/features/query-keys/queryKeys';
import { fetchPlaylistById } from '@test-support/mocks/domains/playlists/shared/features/playlist/lib/playlistApi';
import { playlistTrack } from '@test-support/playlistFixtures';
import { startPlaylist } from '@test-support/trackEditsHarness';
import { loadPlaylist } from '@/domains/playlists/shared/features/playlist/lib/playlistCache';

jest.mock('@/domains/playlists/shared/features/playlist/lib/playlistApi', () =>
	require('@test-support/mocks/domains/playlists/shared/features/playlist/lib/playlistApi'),
);

let client: QueryClient;

beforeEach(() => {
	jest.resetAllMocks();
	client = createTestQueryClient();
	client.setQueryData(queryKeys.playlists.detail('p'), startPlaylist());
});

afterEach(() => {
	client.clear();
});

describe('loadPlaylist', () => {
	it('sorts the fetched tracks by rank', async () => {
		client.clear();
		fetchPlaylistById.mockResolvedValue({
			...startPlaylist(),
			tracks: [playlistTrack('C', 'p'), playlistTrack('A', 'a')],
		});
		const playlist = await loadPlaylist(client, 'p');
		expect(playlist.tracks.map((t) => t.id)).toStrictEqual(['A', 'C']);
	});

	it('keeps a newer track list applied while the request was in flight', async () => {
		fetchPlaylistById.mockResolvedValue(startPlaylist(9));
		const playlist = await loadPlaylist(client, 'p');
		expect(playlist.tracksVersion).toBe(10);
	});
});
