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
import { pendingMovesStore } from '@/domains/playlists/domains/editor/shared/features/track-edits/pendingMovesStore';
import type { MoveTrackResult } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import { deferred } from '@test-support/deferred';
import { moveTrack } from '@/domains/playlists/domains/editor/shared/features/track-edits/lib/trackMoves';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('@/domains/playlists/domains/editor/shared/features/track-edits/lib/tracksApi', () =>
	require('@test-support/mocks/domains/playlists/domains/editor/shared/features/track-edits/lib/tracksApi'),
);
jest.mock('@/domains/playlists/shared/features/playlist/lib/playlistApi', () =>
	require('@test-support/mocks/domains/playlists/shared/features/playlist/lib/playlistApi'),
);

function moved(trackId: string, rank: string, tracksVersion: number): MoveTrackResult {
	return {
		trackId,
		rank,
		tracksVersion,
		rebalanced: false,
	};
}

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

describe('moveTrack', () => {
	it('sends the displayed version and applies the answer', async () => {
		tracksApi.moveTrack.mockResolvedValue(moved('C', 'c', 11));
		await expect(moveTrack(client, 'p', 'C', 'a')).resolves.toBe('moved');
		expect(tracksApi.moveTrack).toHaveBeenCalledWith('p', 'C', 'a', 10);
		expect(trackOrder(client)).toStrictEqual(['A', 'C', 'B']);
		expect(pendingMovesStore.getState().count).toBe(0);
	});

	it('sends two quick moves one after the other with the returned version', async () => {
		const first = deferred<MoveTrackResult>();
		tracksApi.moveTrack
			.mockReturnValueOnce(first.promise)
			.mockResolvedValueOnce(moved('B', '0', 12));
		const moves = Promise.all([
			moveTrack(client, 'p', 'C', 'a'),
			moveTrack(client, 'p', 'B', null),
		]);
		await Promise.resolve();
		expect(tracksApi.moveTrack).toHaveBeenCalledTimes(1);
		expect(pendingMovesStore.getState().count).toBe(2);

		first.resolve(moved('C', 'c', 11));
		await moves;
		expect(tracksApi.moveTrack).toHaveBeenNthCalledWith(2, 'p', 'B', null, 11);
		expect(trackOrder(client)).toStrictEqual(['B', 'A', 'C']);
		expect(pendingMovesStore.getState().count).toBe(0);
	});

	it('reloads when another change landed before its answer', async () => {
		tracksApi.moveTrack.mockResolvedValue(moved('C', 'c', 12));
		fetchPlaylistById.mockResolvedValue(startPlaylist(12));
		await moveTrack(client, 'p', 'C', 'a');
		expect(fetchPlaylistById).toHaveBeenCalledWith('p');
	});

	it.each(['TRACK_MOVED_CONCURRENTLY', 'TRACK_NOT_IN_PLAYLIST', 'PLAYLIST_REBALANCED'])(
		'reloads and rethrows on %s',
		async (code) => {
			tracksApi.moveTrack.mockRejectedValue(new ApiError('conflict', code, undefined, 409));
			fetchPlaylistById.mockResolvedValue(startPlaylist(13));
			await expect(moveTrack(client, 'p', 'C', 'a')).rejects.toMatchObject({ code });
			expect(shownPlaylist(client).tracksVersion).toBe(13);
			expect(pendingMovesStore.getState().count).toBe(0);
		},
	);

	it('does not reload on another error and keeps the order', async () => {
		tracksApi.moveTrack.mockRejectedValue(new ApiError('Network', 'NETWORK_ERROR'));
		await expect(moveTrack(client, 'p', 'C', 'a')).rejects.toThrow('Network');
		expect(fetchPlaylistById).not.toHaveBeenCalled();
		expect(trackOrder(client)).toStrictEqual(['A', 'B', 'C']);
	});

	it('sends the next move after a refused one, with the reloaded version', async () => {
		tracksApi.moveTrack
			.mockRejectedValueOnce(new ApiError('conflict', 'TRACK_MOVED_CONCURRENTLY'))
			.mockResolvedValueOnce(moved('B', '0', 14));
		fetchPlaylistById.mockResolvedValue(startPlaylist(13));
		const results = await Promise.allSettled([
			moveTrack(client, 'p', 'C', 'a'),
			moveTrack(client, 'p', 'B', null),
		]);
		expect(results.map((r) => r.status)).toStrictEqual(['rejected', 'fulfilled']);
		expect(tracksApi.moveTrack).toHaveBeenNthCalledWith(2, 'p', 'B', null, 13);
		expect(shownPlaylist(client).tracksVersion).toBe(14);
	});

	it('skips a queued move once the playlist is left, and frees the drag', async () => {
		const first = deferred<MoveTrackResult>();
		tracksApi.moveTrack.mockReturnValueOnce(first.promise);
		const moves = Promise.all([
			moveTrack(client, 'p', 'C', 'a'),
			moveTrack(client, 'p', 'B', null),
		]);
		await Promise.resolve();
		unsubscribe();
		first.resolve(moved('C', 'c', 11));
		await expect(moves).resolves.toStrictEqual(['moved', 'skipped']);
		expect(tracksApi.moveTrack).toHaveBeenCalledTimes(1);
		expect(pendingMovesStore.getState().count).toBe(0);
		unsubscribe = openPlaylist(client);
	});

	it('does not reload for a conflict on a playlist left meanwhile', async () => {
		const answer = deferred<never>();
		tracksApi.moveTrack.mockReturnValue(answer.promise);
		const moving = moveTrack(client, 'p', 'C', 'a');
		await Promise.resolve();
		unsubscribe();
		answer.resolve(Promise.reject(new ApiError('conflict', 'TRACK_MOVED_CONCURRENTLY')) as never);
		await expect(moving).rejects.toMatchObject({ code: 'TRACK_MOVED_CONCURRENTLY' });
		expect(fetchPlaylistById).not.toHaveBeenCalled();
		unsubscribe = openPlaylist(client);
	});
});
