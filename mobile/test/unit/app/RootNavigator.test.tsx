import React from 'react';
import { Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, render, screen } from '@testing-library/react-native';
import { RootNavigator } from '@/app/RootNavigator';
import {
	keepPendingLink,
	takePendingLink,
} from '@test-support/mocks/features/shell/lib/pendingLink';
import {
	getAuthState,
	resetToSignedOut,
	setAuthState,
	stubSessionRestore,
} from '@test-support/authSessionState';
import { silenceLogger } from '@test-support/silenceLogger';
import { restoreAsyncStorageImplementations } from '@test-support/restoreAsyncStorageImplementations';
import { provideTheme } from '@test-support/provideTheme';

const ID = '3f2b8c1e-9a4d-4e7b-8c2a-1d5e6f7a8b9c';

jest.mock('@/features/shell/lib/pendingLink', () =>
	require('@test-support/mocks/features/shell/lib/pendingLink'),
);
jest.mock('@/shared/features/backend/lib/authSession', () =>
	require('@test-support/mocks/shared/features/backend/lib/authSession'),
);
jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('@/domains/user/domains/auth/shared/features/sign-in/lib/googleSignIn', () => ({
	configureGoogleSignIn: jest.fn(),
}));
jest.mock('@/domains/user/domains/auth/shared/features/sign-in/lib/facebookSignIn', () => ({
	initializeFacebookSDK: jest.fn(),
}));

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

jest.mock('@/shared/features/backend/lib/backendUrl', () => ({
	loadBackendUrl: () => Promise.resolve(),
	getBackendUrl: () => 'http://backend.test',
}));

jest.mock('@/shared/features/backend/hooks/useSocketState', () => {
	const state = { connect: jest.fn(), disconnect: jest.fn() };
	return { useSocketState: (select: (s: typeof state) => unknown) => select(state) };
});

jest.mock('@/domains/playback/features/audio-engine/hooks/useMusicControlEmitter', () => ({
	useMusicControlEmitter: jest.fn(),
}));

jest.mock('@/shared/features/theme/components/LoadingSpinner', () => ({
	LoadingSpinner: () => null,
}));

jest.mock('@/app/AppNavigator', () => {
	const { Text } = jest.requireActual('react-native');
	const { createNativeStackNavigator } = jest.requireActual('@react-navigation/native-stack');
	const { createBottomTabNavigator } = jest.requireActual('@react-navigation/bottom-tabs');
	const Tab = createBottomTabNavigator();
	const Playlists = createNativeStackNavigator();
	const Friends = createNativeStackNavigator();
	function show(label: string) {
		return ({ route }: { route: { params?: Record<string, string> } }) => (
			<Text>{`${label} ${JSON.stringify(route.params ?? {})}`}</Text>
		);
	}
	function PlaylistsNavigator() {
		return (
			<Playlists.Navigator>
				<Playlists.Screen name="Playlists" component={show('playlists')} />
				<Playlists.Screen name="PlaylistDetail" component={show('playlist-detail')} />
			</Playlists.Navigator>
		);
	}
	function FriendsNavigator() {
		return (
			<Friends.Navigator>
				<Friends.Screen name="Friends" component={show('friends')} />
				<Friends.Screen name="UserProfile" component={show('user-profile')} />
			</Friends.Navigator>
		);
	}
	return {
		AppNavigator: () => (
			<Tab.Navigator>
				<Tab.Screen name="PlaylistsTab" component={PlaylistsNavigator} />
				<Tab.Screen name="SearchTab" component={show('search')} />
				<Tab.Screen name="FriendsTab" component={FriendsNavigator} />
				<Tab.Screen name="ProfileTab" component={show('profile')} />
			</Tab.Navigator>
		),
	};
});

jest.mock('@/app/AuthNavigator', () => {
	const { Text } = jest.requireActual('react-native');
	return { AuthNavigator: () => <Text>sign-in</Text> };
});

jest.mock('react-native-safe-area-context', () => {
	const actual = jest.requireActual('react-native-safe-area-context');
	const insets = { top: 0, bottom: 0, left: 0, right: 0 };
	return {
		...actual,
		useSafeAreaInsets: () => insets,
		useSafeAreaFrame: () => ({ x: 0, y: 0, width: 390, height: 844 }),
		SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
	};
});

function signIn() {
	return act(() => {
		setAuthState({ isAuthenticated: true });
	});
}

async function renderWithUrl(url: string | null, signedIn: boolean) {
	jest.spyOn(Linking, 'getInitialURL').mockResolvedValue(url as string);
	stubSessionRestore(signedIn);
	render(<RootNavigator />);
	await act(async () => {});
}

beforeEach(() => {
	jest.restoreAllMocks();
	let pendingPath: string | null = null;
	jest.mocked(keepPendingLink).mockImplementation((path) => {
		pendingPath = path;
	});
	jest.mocked(takePendingLink).mockImplementation(() => {
		const path = pendingPath;
		pendingPath = null;
		return path;
	});
});

describe('RootNavigator share links', () => {
	it('opens a playlist link on start when signed in', async () => {
		await renderWithUrl(`zumik://playlist/${ID}`, true);
		expect(await screen.findByText(`playlist-detail {"id":"${ID}"}`)).toBeTruthy();
	});

	it('opens a link received while signed out once signed in', async () => {
		await renderWithUrl(`zumik://user/${ID}`, false);
		expect(screen.getByText('sign-in')).toBeTruthy();

		signIn();

		expect(await screen.findByText(`user-profile {"userId":"${ID}"}`)).toBeTruthy();
	});

	it('opens a link received while the app is open', async () => {
		let onUrl: ((event: { url: string }) => void) | undefined;
		jest.spyOn(Linking, 'addEventListener').mockImplementation((_type, listener) => {
			onUrl = listener as typeof onUrl;
			return { remove: jest.fn() } as unknown as ReturnType<typeof Linking.addEventListener>;
		});
		await renderWithUrl(null, true);
		expect(await screen.findByText('playlists {}')).toBeTruthy();

		act(() => onUrl?.({ url: `zumik://user/${ID}` }));

		expect(await screen.findByText(`user-profile {"userId":"${ID}"}`)).toBeTruthy();
	});

	it('ignores a malformed link and starts normally', async () => {
		await renderWithUrl('zumik://playlist/abc', true);
		expect(await screen.findByText('playlists {}')).toBeTruthy();
	});
});

describe('RootNavigator session restore', () => {
	const fetchMock = jest.fn();
	const user = {
		id: 'user-a',
		email: 'a@example.com',
		username: 'alice',
		createdAt: '2025-01-01T00:00:00Z',
		updatedAt: '2025-01-01T00:00:00Z',
	};

	function jsonResponse(status: number, body: object): Response {
		return {
			ok: status >= 200 && status < 300,
			status,
			statusText: '',
			json: () => Promise.resolve(body),
			text: () => Promise.resolve(JSON.stringify(body)),
		} as unknown as Response;
	}

	async function storeExpiredSession(): Promise<void> {
		await AsyncStorage.multiSet([
			['@zumik/auth_user', JSON.stringify(user)],
			['@zumik/access_token', 'stored-access'],
			['@zumik/refresh_token', 'stored-refresh'],
			['@zumik/is_authenticated', 'true'],
			['@zumik/token_expires_at', String(Date.now() - 60_000)],
		]);
	}

	async function renderColdStart(): Promise<void> {
		jest.spyOn(Linking, 'getInitialURL').mockResolvedValue(null as unknown as string);
		resetToSignedOut();
		render(<RootNavigator />);
		await act(async () => {});
	}

	const realFetch = globalThis.fetch;

	afterEach(() => {
		globalThis.fetch = realFetch;
		jest.restoreAllMocks();
		resetToSignedOut();
	});

	beforeEach(async () => {
		restoreAsyncStorageImplementations();
		silenceLogger();
		globalThis.fetch = fetchMock as unknown as typeof fetch;
		fetchMock.mockReset();
		await AsyncStorage.clear();
		await storeExpiredSession();
	});

	it('refreshes an expired stored session through the backend and opens the app', async () => {
		const expiresAt = Math.floor(Date.now() / 1000) + 3600;
		fetchMock.mockResolvedValue(
			jsonResponse(200, {
				success: true,
				data: {
					user,
					session: {
						accessToken: 'new-access',
						refreshToken: 'new-refresh',
						expiresIn: 3600,
						expiresAt,
					},
				},
			}),
		);

		await renderColdStart();

		expect(await screen.findByText('playlists {}')).toBeTruthy();
		expect(fetchMock).toHaveBeenCalledTimes(1);
		const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
		expect(url).toBe('http://backend.test/api/auth/refresh');
		expect(JSON.parse(init.body as string)).toStrictEqual({ refreshToken: 'stored-refresh' });
		expect(getAuthState()).toMatchObject({
			accessToken: 'new-access',
			refreshToken: 'new-refresh',
			tokenExpiresAt: expiresAt * 1000,
			isAuthenticated: true,
		});
		expect(await AsyncStorage.getItem('@zumik/access_token')).toBe('new-access');
	});

	it('lands on sign-in with storage cleared when the backend refuses the refresh', async () => {
		fetchMock.mockResolvedValue(
			jsonResponse(401, {
				success: false,
				error: { message: 'Invalid or expired refresh token', code: 'INVALID_REFRESH_TOKEN' },
			}),
		);

		await renderColdStart();

		expect(await screen.findByText('sign-in')).toBeTruthy();
		expect(fetchMock).toHaveBeenCalledTimes(1);
		expect(fetchMock.mock.calls[0][0]).toBe('http://backend.test/api/auth/refresh');
		expect(getAuthState()).toMatchObject({
			user: null,
			accessToken: null,
			refreshToken: null,
			isAuthenticated: false,
		});
		expect(await AsyncStorage.getItem('@zumik/access_token')).toBeNull();
		expect(await AsyncStorage.getItem('@zumik/refresh_token')).toBeNull();
		expect(await AsyncStorage.getItem('@zumik/is_authenticated')).toBeNull();
	});
});
