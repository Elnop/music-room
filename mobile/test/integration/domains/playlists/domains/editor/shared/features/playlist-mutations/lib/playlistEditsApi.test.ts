import * as playlistEditsApi from '@/domains/playlists/domains/editor/shared/features/playlist-mutations/lib/playlistEditsApi';
import { apiRequest } from '@test-support/mocks/shared/features/backend/lib/apiRequest';

jest.mock('@/shared/features/backend/lib/apiRequest', () =>
	require('@test-support/mocks/shared/features/backend/lib/apiRequest'),
);

const request = jest.mocked(apiRequest);

beforeEach(() => {
	request.mockReset();
	request.mockResolvedValue(undefined);
});

describe('playlistEditsApi', () => {
	it('creates, updates and deletes', async () => {
		request.mockResolvedValue({ playlist: { id: 'p' } });
		await playlistEditsApi.createPlaylist({ name: 'Mix' });
		await playlistEditsApi.updatePlaylist('p', { name: 'New' });
		await playlistEditsApi.deletePlaylist('p');
		expect(request).toHaveBeenNthCalledWith(1, '/api/playlists', {
			method: 'POST',
			body: JSON.stringify({ name: 'Mix' }),
		});
		expect(request).toHaveBeenNthCalledWith(2, '/api/playlists/p', {
			method: 'PATCH',
			body: JSON.stringify({ name: 'New' }),
		});
		expect(request).toHaveBeenNthCalledWith(3, '/api/playlists/p', { method: 'DELETE' });
	});
});
