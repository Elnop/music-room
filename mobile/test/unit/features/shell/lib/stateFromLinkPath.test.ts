import { stateFromLinkPath } from '@/features/shell/lib/stateFromLinkPath';

const ID = '3f2b8c1e-9a4d-4e7b-8c2a-1d5e6f7a8b9c';

describe('stateFromLinkPath outside a browser', () => {
	it('opens the playlist detail above the playlists list', () => {
		const state = stateFromLinkPath(`playlist/${ID}`);
		expect(state?.routes[0]).toMatchObject({
			name: 'PlaylistsTab',
			state: {
				routes: [{ name: 'Playlists' }, { name: 'PlaylistDetail', params: { id: ID } }],
			},
		});
	});

	it('opens a user profile in the friends tab', () => {
		const state = stateFromLinkPath(`user/${ID}`);
		expect(state?.routes[0]).toMatchObject({
			name: 'FriendsTab',
			state: {
				routes: [{ name: 'Friends' }, { name: 'UserProfile', params: { userId: ID } }],
			},
		});
	});

	it.each([
		'playlist/abc',
		`playlist/${ID}/extra`,
		`track/${ID}`,
		'auth/callback?code=x',
		'',
		'user/',
		'login',
		'profile/settings',
		`playlist/${ID}/edit`,
	])('ignores %j', (path) => {
		expect(stateFromLinkPath(path)).toBeUndefined();
	});
});
