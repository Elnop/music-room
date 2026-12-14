import type { QueryClient } from '@tanstack/react-query';
import { createTestQueryClient } from '@test-support/createTestQueryClient';
import { queryKeys } from '@/shared/features/query-keys/queryKeys';
import { ApiError } from '@/shared/features/backend/lib/ApiError';
import * as tracksApi from '@test-support/mocks/domains/playlists/domains/editor/shared/features/track-edits/lib/tracksApi';
import { fetchPlaylistById } from '@test-support/mocks/domains/playlists/shared/features/playlist/lib/playlistApi';
import {
	openPlaylist,
	shownPlaylist,
	startPlaylist,
	trackOrder,
} from '@test-support/trackEditsHarness';
import { playlistTrack } from '@test-support/playlistFixtures';
import { deferred } from '@test-support/deferred';
import {
	addTrack,
	removeTrack,
} from '@/domains/playlists/domains/editor/shared/features/track-edits/lib/trackEdits';

jest.mock('@/domains/playlists/domains/editor/shared/features/track-edits/lib/tracksApi', () =>
	require('@test-support/mocks/domains/playlists/domains/editor/shared/features/track-edits/lib/tracksApi'),
);
jest.mock('@/domains/playlists/shared/features/playlist/lib/playlistApi', () =>
	require('@test-support/mocks/domains/playlists/shared/features/playlist/lib/playlistApi'),
);

let client: QueryClient;
let unsubscribe: () => void;

beforeEach(() => {
	jest.resetAllMocks();
	client = createTestQueryClient();
	client.setQueryData(queryKeys.playlists.detail('p'), startPlaylist());
	unsubscribe = openPlaylist(client);
});

afterEach(() => {
	unsubscribe();
	client.clear();
});

describe('add and remove', () => {
	it('adds the returned track at its rank and takes the version', async () => {
		tracksApi.addTrack.mockResolvedValue({
			track: playlistTrack('D', 'w'),
			tracksVersion: 11,
			rebalanced: false,
		});
		await addTrack(client, 'p', { trackUri: 'D', title: 'D', artist: 'A', durationMs: 1 });
		expect(trackOrder(client)).toStrictEqual(['A', 'B', 'C', 'D']);
		expect(shownPlaylist(client).tracksVersion).toBe(11);
		expect(fetchPlaylistById).not.toHaveBeenCalled();
	});

	it('reloads after an add that rebalanced the playlist', async () => {
		tracksApi.addTrack.mockResolvedValue({
			track: playlistTrack('D', 'w'),
			tracksVersion: 11,
			rebalanced: true,
		});
		fetchPlaylistById.mockResolvedValue(startPlaylist(11));
		await addTrack(client, 'p', { trackUri: 'D', title: 'D', artist: 'A', durationMs: 1 });
		expect(fetchPlaylistById).toHaveBeenCalledWith('p');
	});

	it('removes a track at once and only advances the version on the answer', async () => {
		const answer = deferred<{ tracksVersion: number }>();
		tracksApi.removeTrack.mockReturnValue(answer.promise);
		const removing = removeTrack(client, 'p', 'B');
		expect(trackOrder(client)).toStrictEqual(['A', 'C']);
		answer.resolve({ tracksVersion: 11 });
		await removing;
		expect(trackOrder(client)).toStrictEqual(['A', 'C']);
		expect(shownPlaylist(client).tracksVersion).toBe(11);
		expect(fetchPlaylistById).not.toHaveBeenCalled();
	});

	it('restores the server list when a remove fails', async () => {
		tracksApi.removeTrack.mockRejectedValue(new ApiError('nope', 'TRACK_NOT_IN_PLAYLIST'));
		fetchPlaylistById.mockResolvedValue({
			...startPlaylist(),
			tracks: [playlistTrack('A', 'a'), playlistTrack('B', 'h'), playlistTrack('C', 'p')],
		});
		await expect(removeTrack(client, 'p', 'B')).rejects.toThrow('nope');
		expect(trackOrder(client)).toStrictEqual(['A', 'B', 'C']);
	});

	it('does not reload a playlist left before a remove fails', async () => {
		unsubscribe();
		tracksApi.removeTrack.mockRejectedValue(new Error('nope'));
		await expect(removeTrack(client, 'p', 'B')).rejects.toThrow('nope');
		expect(fetchPlaylistById).not.toHaveBeenCalled();
		unsubscribe = openPlaylist(client);
	});
});
