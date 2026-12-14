import * as peopleApi from '@/domains/playlists/shared/features/playlist/lib/peopleApi';
import { apiRequest } from '@test-support/mocks/shared/features/backend/lib/apiRequest';

jest.mock('@/shared/features/backend/lib/apiRequest', () =>
	require('@test-support/mocks/shared/features/backend/lib/apiRequest'),
);

const request = jest.mocked(apiRequest);

beforeEach(() => {
	request.mockReset();
	request.mockResolvedValue(undefined);
});

describe('peopleApi', () => {
	it('reads friends, a profile and a user search', async () => {
		await peopleApi.getFriends();
		await peopleApi.getUserProfile('u');
		await peopleApi.searchUsers('bob');
		expect(request).toHaveBeenNthCalledWith(1, '/api/friends', { method: 'GET' });
		expect(request).toHaveBeenNthCalledWith(2, '/api/profile/u', { method: 'GET' });
		expect(request).toHaveBeenNthCalledWith(3, '/api/profile/search?q=bob&limit=20', {
			method: 'GET',
		});
	});
});
