import React from 'react';
import { Linking, View } from 'react-native';
import type { ParamListBase, RouteProp } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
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
import { AppNavigator } from '@test-support/mocks/app/AppNavigator';
import { AuthNavigator } from '@test-support/mocks/app/AuthNavigator';
import { LoadingSpinner } from '@test-support/mocks/shared/features/theme/components/LoadingSpinner';
import { stubSocketState } from '@test-support/stubSocketState';
import {
	getBackendUrl,
	loadBackendUrl,
} from '@test-support/mocks/shared/features/backend/lib/backendUrl';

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

jest.mock('@/domains/user/domains/auth/shared/features/auth-client/lib/googleSignIn', () =>
	require('@test-support/mocks/domains/user/domains/auth/shared/features/auth-client/lib/googleSignIn'),
);
jest.mock('@/domains/user/domains/auth/shared/features/auth-client/lib/facebookSignIn', () =>
	require('@test-support/mocks/domains/user/domains/auth/shared/features/auth-client/lib/facebookSignIn'),
);

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

jest.mock('@/shared/features/backend/lib/backendUrl', () =>
	require('@test-support/mocks/shared/features/backend/lib/backendUrl'),
);

jest.mock('@/shared/features/backend/hooks/useSocketState', () =>
	require('@test-support/mocks/shared/features/backend/hooks/useSocketState'),
);

jest.mock(
	'@/domains/playback/domains/control-delegation/features/remote-device/hooks/useMusicControlEmitter',
	() =>
		require('@test-support/mocks/domains/playback/domains/control-delegation/features/remote-device/hooks/useMusicControlEmitter'),
);

jest.mock('@/shared/features/theme/components/LoadingSpinner', () =>
	require('@test-support/mocks/shared/features/theme/components/LoadingSpinner'),
);

jest.mock('@/app/AppNavigator', () => require('@test-support/mocks/app/AppNavigator'));

jest.mock('@/app/AuthNavigator', () => require('@test-support/mocks/app/AuthNavigator'));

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

function show(label: string) {
	return ({ route }: { route: RouteProp<ParamListBase> }) => (
		<View testID={`${label} ${JSON.stringify(route.params ?? {})}`} />
	);
}

function configureNavigators() {
	function PlaylistsNavigator() {
		const Playlists = createNativeStackNavigator();
		return (
			<Playlists.Navigator>
				<Playlists.Screen name="Playlists" component={show('playlists')} />
				<Playlists.Screen name="PlaylistDetail" component={show('playlist-detail')} />
			</Playlists.Navigator>
		);
	}

	function FriendsNavigator() {
		const Friends = createNativeStackNavigator();
		return (
			<Friends.Navigator>
				<Friends.Screen name="Friends" component={show('friends')} />
				<Friends.Screen name="UserProfile" component={show('user-profile')} />
			</Friends.Navigator>
		);
	}

	const Tab = createBottomTabNavigator();
	jest.mocked(AppNavigator).mockImplementation(() => (
		<Tab.Navigator>
			<Tab.Screen name="PlaylistsTab" component={PlaylistsNavigator} />
			<Tab.Screen name="SearchTab" component={show('search')} />
			<Tab.Screen name="FriendsTab" component={FriendsNavigator} />
			<Tab.Screen name="ProfileTab" component={show('profile')} />
		</Tab.Navigator>
	));
	jest.mocked(AuthNavigator).mockImplementation(() => <View testID="sign-in" />);
	jest.mocked(LoadingSpinner).mockImplementation(() => <></>);
	stubSocketState({ connect: jest.fn(), disconnect: jest.fn() });
	jest.mocked(loadBackendUrl).mockResolvedValue('http://backend.test');
	jest.mocked(getBackendUrl).mockReturnValue('http://backend.test');
}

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
	configureNavigators();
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
		expect(await screen.findByTestId(`playlist-detail {"id":"${ID}"}`)).toBeTruthy();
	});

	it('opens a link received while signed out once signed in', async () => {
		await renderWithUrl(`zumik://user/${ID}`, false);
		expect(screen.getByTestId('sign-in')).toBeTruthy();

		signIn();

		expect(await screen.findByTestId(`user-profile {"userId":"${ID}"}`)).toBeTruthy();
	});

	it('opens a link received while the app is open', async () => {
		let onUrl: ((event: { url: string }) => void) | undefined;
		jest.spyOn(Linking, 'addEventListener').mockImplementation((_type, listener) => {
			onUrl = listener as typeof onUrl;
			return { remove: jest.fn() } as unknown as ReturnType<typeof Linking.addEventListener>;
		});
		await renderWithUrl(null, true);
		expect(await screen.findByTestId('playlists {}')).toBeTruthy();

		act(() => onUrl?.({ url: `zumik://user/${ID}` }));

		expect(await screen.findByTestId(`user-profile {"userId":"${ID}"}`)).toBeTruthy();
	});

	it('ignores a malformed link and starts normally', async () => {
		await renderWithUrl('zumik://playlist/abc', true);
		expect(await screen.findByTestId('playlists {}')).toBeTruthy();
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

		expect(await screen.findByTestId('playlists {}')).toBeTruthy();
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

		expect(await screen.findByTestId('sign-in')).toBeTruthy();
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
