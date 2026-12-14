import * as tracksApi from '@/domains/playlists/domains/editor/shared/features/track-edits/lib/tracksApi';
import { apiRequest } from '@test-support/mocks/shared/features/backend/lib/apiRequest';

jest.mock('@/shared/features/backend/lib/apiRequest', () =>
	require('@test-support/mocks/shared/features/backend/lib/apiRequest'),
);

const request = jest.mocked(apiRequest);

beforeEach(() => {
	request.mockReset();
	request.mockResolvedValue(undefined);
});

describe('tracksApi', () => {
	it('moves a track with afterRank and the expected version', async () => {
		const result = { trackId: 't', rank: 'c', tracksVersion: 11, rebalanced: false };
		request.mockResolvedValue(result);

		await expect(tracksApi.moveTrack('p', 't', null, 10)).resolves.toStrictEqual(result);

		expect(request).toHaveBeenCalledWith('/api/playlists/p/tracks/t/move', {
			method: 'POST',
			body: JSON.stringify({ afterRank: null, expectedVersion: 10 }),
		});
	});

	it('returns the remove result', async () => {
		request.mockResolvedValue({ tracksVersion: 4 });
		await expect(tracksApi.removeTrack('p', 't')).resolves.toStrictEqual({ tracksVersion: 4 });
		expect(request).toHaveBeenCalledWith('/api/playlists/p/tracks/t', { method: 'DELETE' });
	});
});

describe('tracksApi.addTrack', () => {
	it('sends the track without an id', async () => {
		const result = { track: { id: 't' }, tracksVersion: 2, rebalanced: false };
		request.mockResolvedValue(result);
		const track = { trackUri: 'u', title: 'T', artist: 'A', durationMs: 1 };
		await expect(tracksApi.addTrack('p', track)).resolves.toStrictEqual(result);
		expect(request).toHaveBeenCalledWith('/api/playlists/p/tracks', {
			method: 'POST',
			body: JSON.stringify(track),
		});
	});
});
