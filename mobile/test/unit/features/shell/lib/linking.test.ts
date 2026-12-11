import type { NavigationContainerRef } from '@react-navigation/native';
import { Platform } from 'react-native';
import type { AppTabsParamList } from '@/app/AppNavigator';
import { createLinking, openPendingLink } from '@/features/shell/lib/linking';
import {
	keepPendingLink,
	takePendingLink,
} from '@test-support/mocks/features/shell/lib/pendingLink';

jest.mock('@/features/shell/lib/pendingLink', () =>
	require('@test-support/mocks/features/shell/lib/pendingLink'),
);

const ID = '3f2b8c1e-9a4d-4e7b-8c2a-1d5e6f7a8b9c';

type Options = Parameters<NonNullable<ReturnType<typeof createLinking>['getStateFromPath']>>[1];

function playlistDetailState() {
	return {
		routes: [
			{
				name: 'PlaylistsTab',
				state: {
					routes: [{ name: 'Playlists' }, { name: 'PlaylistDetail', params: { id: ID } }],
				},
			},
		],
	};
}

function userProfileState() {
	return {
		routes: [
			{
				name: 'FriendsTab',
				state: {
					routes: [{ name: 'Friends' }, { name: 'UserProfile', params: { userId: ID } }],
				},
			},
		],
	};
}

function fakeRef(ready = true) {
	const ref = {
		isReady: jest.fn(() => ready),
		dispatch: jest.fn(),
		resetRoot: jest.fn(),
	};
	return ref as typeof ref & NavigationContainerRef<AppTabsParamList>;
}

describe('createLinking', () => {
	it('declares the zumik:// prefix', () => {
		expect(createLinking(() => true).prefixes).toStrictEqual(['zumik://']);
	});

	it('applies a link when signed in', () => {
		const linking = createLinking(() => true);
		const state = linking.getStateFromPath!(`playlist/${ID}`, linking.config as Options);
		expect(state?.routes[0].name).toBe('PlaylistsTab');
		expect(keepPendingLink).not.toHaveBeenCalled();
	});

	it('keeps a link received while signed out', () => {
		const linking = createLinking(() => false);
		expect(linking.getStateFromPath!(`user/${ID}`, linking.config as Options)).toBeUndefined();
		expect(keepPendingLink).toHaveBeenCalledWith(`user/${ID}`);
		expect(keepPendingLink).toHaveBeenCalledTimes(1);
	});

	it('does not keep a malformed link', () => {
		const linking = createLinking(() => false);
		linking.getStateFromPath!('playlist/abc', linking.config as Options);
		expect(keepPendingLink).not.toHaveBeenCalled();
	});
});

function runInBrowser() {
	const originalOS = Platform.OS;
	const originalLocation = Object.getOwnPropertyDescriptor(globalThis, 'location');
	beforeEach(() => {
		Platform.OS = 'web';
		Object.defineProperty(globalThis, 'location', {
			value: { origin: 'http://localhost:8081' },
			configurable: true,
		});
	});
	afterEach(() => {
		Platform.OS = originalOS;
		if (originalLocation) Object.defineProperty(globalThis, 'location', originalLocation);
		else Reflect.deleteProperty(globalThis, 'location');
	});
}

function runUnderBasePath() {
	const originalBase = process.env.EXPO_BASE_URL;
	beforeEach(() => {
		process.env.EXPO_BASE_URL = '/music-room';
	});
	afterEach(() => {
		if (originalBase === undefined) delete process.env.EXPO_BASE_URL;
		else process.env.EXPO_BASE_URL = originalBase;
	});
}

describe('createLinking in a browser', () => {
	runInBrowser();

	it('adds the page origin to the zumik:// prefix', () => {
		expect(createLinking(() => true).prefixes).toStrictEqual(['zumik://', 'http://localhost:8081']);
	});

	it('opens a reloaded /playlist/<id> address', () => {
		const linking = createLinking(() => true);
		const state = linking.getStateFromPath!(`/playlist/${ID}`, linking.config as Options);
		expect(state?.routes[0].name).toBe('PlaylistsTab');
	});

	it.each([
		['/settings', 'ProfileTab'],
		[`/event/${ID}`, 'HomeTab'],
		['/friends', 'FriendsTab'],
	])('opens the %s screen when signed in', (path, tab) => {
		const linking = createLinking(() => true);
		expect(linking.getStateFromPath!(path, linking.config as Options)?.routes[0].name).toBe(tab);
	});

	it.each(['/login', '/welcome', '/nowhere', `/playlist/${ID}/extra`])(
		'opens the home for %s when signed in',
		(path) => {
			const linking = createLinking(() => true);
			expect(linking.getStateFromPath!(path, linking.config as Options)).toBeUndefined();
			expect(keepPendingLink).not.toHaveBeenCalled();
		},
	);

	it('opens /privacy in both sessions', () => {
		const signedOut = createLinking(() => false);
		expect(
			signedOut.getStateFromPath!('/privacy', signedOut.config as Options)?.routes.map(
				(r) => r.name,
			),
		).toStrictEqual(['Welcome', 'PrivacyPolicy']);
		const signedIn = createLinking(() => true);
		expect(signedIn.getStateFromPath!('/privacy', signedIn.config as Options)?.routes[0].name).toBe(
			'ProfileTab',
		);
		expect(keepPendingLink).not.toHaveBeenCalled();
	});

	it('opens the welcome screen at the root when signed out', () => {
		const linking = createLinking(() => false);
		const state = linking.getStateFromPath!('/', linking.config as Options);
		expect(state?.routes.map((route) => route.name)).toStrictEqual(['Welcome']);
		expect(linking.getPathFromState!({ routes: [{ name: 'Welcome' }] }, linking.config)).toBe('/');
	});

	it('opens a signed-out screen when signed out', () => {
		const linking = createLinking(() => false);
		const state = linking.getStateFromPath!('/register', linking.config as Options);
		expect(state?.routes.map((route) => route.name)).toStrictEqual(['Welcome', 'Register']);
	});

	it('keeps an app screen opened signed out, but not the home', () => {
		const linking = createLinking(() => false);
		expect(
			linking.getStateFromPath!('/profile/devices', linking.config as Options),
		).toBeUndefined();
		expect(keepPendingLink).toHaveBeenCalledWith('/profile/devices');
		linking.getStateFromPath!('/', linking.config as Options);
		expect(keepPendingLink).toHaveBeenCalledTimes(1);
	});

	it('writes the share path in the address bar', () => {
		const linking = createLinking(() => true);
		const state = playlistDetailState();
		expect(linking.getPathFromState!(state, linking.config)).toBe(`/playlist/${ID}`);
	});
});

describe('createLinking in a browser under a base path', () => {
	runInBrowser();
	runUnderBasePath();

	it('adds the base path to the origin prefix', () => {
		expect(createLinking(() => true).prefixes).toStrictEqual([
			'zumik://',
			'http://localhost:8081/music-room',
		]);
	});

	it.each(['playlist', 'user'])('opens a direct /music-room/%s/<id> address', (kind) => {
		const linking = createLinking(() => true);
		const state = linking.getStateFromPath!(`/music-room/${kind}/${ID}`, linking.config as Options);
		expect(state?.routes[0].name).toBe(kind === 'playlist' ? 'PlaylistsTab' : 'FriendsTab');
	});

	it('keeps the app path of a link received signed out', () => {
		const linking = createLinking(() => false);
		linking.getStateFromPath!(`/music-room/playlist/${ID}`, linking.config as Options);
		expect(keepPendingLink).toHaveBeenCalledWith(`/playlist/${ID}`);
	});

	it('writes the address under the base path', () => {
		const linking = createLinking(() => true);
		const state = userProfileState();
		expect(linking.getPathFromState!(state, linking.config)).toBe(`/music-room/user/${ID}`);
		expect(linking.getPathFromState!({ routes: [{ name: 'Login' }] }, linking.config)).toBe(
			'/music-room/login',
		);
		expect(linking.getPathFromState!({ routes: [{ name: 'Welcome' }] }, linking.config)).toBe(
			'/music-room/',
		);
	});
});

describe('openPendingLink', () => {
	it('navigates to the pending link once, then forgets it', () => {
		jest.mocked(takePendingLink).mockReturnValueOnce(`playlist/${ID}`).mockReturnValue(null);
		const ref = fakeRef();

		expect(openPendingLink(ref)).toBe(true);
		expect(ref.dispatch).toHaveBeenCalledWith(
			expect.objectContaining({
				type: 'NAVIGATE',
				payload: expect.objectContaining({
					name: 'PlaylistsTab',
					params: expect.objectContaining({
						state: expect.objectContaining({
							routes: [{ name: 'Playlists' }, { name: 'PlaylistDetail', params: { id: ID } }],
						}),
					}),
				}),
			}),
		);
		expect(openPendingLink(ref)).toBe(false);
		expect(ref.dispatch).toHaveBeenCalledTimes(1);
	});

	it('does nothing without a pending link', () => {
		const ref = fakeRef();
		expect(openPendingLink(ref)).toBe(false);
		expect(ref.dispatch).not.toHaveBeenCalled();
	});

	it('keeps the link while the navigator is not ready', () => {
		jest.mocked(takePendingLink).mockReturnValue(`user/${ID}`);
		expect(openPendingLink(fakeRef(false))).toBe(false);
		expect(takePendingLink).not.toHaveBeenCalled();
	});
});
