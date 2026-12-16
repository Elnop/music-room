import * as playlistApi from '@/domains/playlists/shared/features/playlist/lib/playlistApi';
import { apiRequest } from '@test-support/mocks/shared/features/backend/lib/apiRequest';

jest.mock('@/shared/features/backend/lib/apiRequest', () =>
	require('@test-support/mocks/shared/features/backend/lib/apiRequest'),
);

const request = jest.mocked(apiRequest);

beforeEach(() => {
	request.mockReset();
	request.mockResolvedValue(undefined);
});

describe('playlistApi', () => {
	it('unwraps the lists and the playlist', async () => {
		request.mockResolvedValue({ playlists: [{ id: 'p' }], playlist: { id: 'p' } });
		await expect(playlistApi.fetchPlaylists()).resolves.toStrictEqual([{ id: 'p' }]);
		await expect(playlistApi.fetchPublicPlaylists()).resolves.toStrictEqual([{ id: 'p' }]);
		await expect(playlistApi.fetchUserPublicPlaylists('u')).resolves.toStrictEqual([{ id: 'p' }]);
		await expect(playlistApi.fetchPlaylistById('p')).resolves.toStrictEqual({ id: 'p' });
		expect(request).toHaveBeenCalledWith('/api/playlists/user/u');
	});
});
