import { searchTracks } from '@/domains/playlists/domains/editor/features/search-tracks/lib/searchTracks';
import { apiRequest } from '@test-support/mocks/shared/features/backend/lib/apiRequest';

jest.mock('@/shared/features/backend/lib/apiRequest', () =>
	require('@test-support/mocks/shared/features/backend/lib/apiRequest'),
);

const request = jest.mocked(apiRequest);

describe('searchTracks', () => {
	beforeEach(() => {
		request.mockReset();
	});

	it('returns the SoundCloud collection, or nothing', async () => {
		request.mockResolvedValueOnce({ collection: [{ id: 1 }] }).mockResolvedValueOnce({});
		await expect(searchTracks('daft')).resolves.toStrictEqual([{ id: 1 }]);
		await expect(searchTracks('daft')).resolves.toStrictEqual([]);
		expect(request).toHaveBeenCalledWith('/api/soundcloud/search?q=daft&limit=20');
	});
});
