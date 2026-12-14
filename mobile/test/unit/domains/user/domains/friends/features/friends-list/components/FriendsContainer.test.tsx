import { act, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { createStore } from 'zustand';
import { registerAuthSession } from '@test-support/mocks/shared/features/backend/lib/authSession';
import type { SessionView } from '@/shared/features/backend/types/sessionTypes';
import { friendsApi } from '@test-support/mocks/domains/user/domains/friends/shared/features/follows/friendsApi';
import { apiErrorMessage } from '@test-support/mocks/shared/features/backend/lib/apiErrorMessage';
import { renderWithClient } from '@test-support/renderWithClient';
import { signIn } from '@test-support/signIn';
import { FriendsContainer } from '@/domains/user/domains/friends/features/friends-list/components/FriendsContainer';
import { provideTheme } from '@test-support/provideTheme';

jest.mock('@/shared/features/backend/lib/authSession', () =>
	require('@test-support/mocks/shared/features/backend/lib/authSession'),
);
jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('socket.io-client', () => ({ io: jest.fn() }));

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

jest.mock('@/shared/features/backend/lib/apiErrorMessage', () =>
	require('@test-support/mocks/shared/features/backend/lib/apiErrorMessage'),
);

jest.mock('@react-navigation/native', () => {
	const { useEffect } = jest.requireActual('react');
	return {
		useNavigation: () => ({ navigate: jest.fn() }),
		useFocusEffect: (effect: () => void) => {
			useEffect(effect, [effect]);
		},
	};
});

jest.mock('@/shared/features/theme/lib/toast', () =>
	require('@test-support/mocks/shared/features/theme/lib/toast'),
);

jest.mock('@/domains/user/domains/friends/shared/features/follows/friendsApi', () =>
	require('@test-support/mocks/domains/user/domains/friends/shared/features/follows/friendsApi'),
);

const SEARCH_EMPTY = 'Commencez à taper pour trouver des utilisateurs';
const BOB = { id: 'f1', username: 'bob', displayName: 'Bob' };

function signedOutSession() {
	const store = createStore<SessionView>(() => ({
		user: null,
		accessToken: null,
		isAuthenticated: false,
	}));
	registerAuthSession({
		store,
		isTokenExpiringSoon: () => false,
		refreshAccessToken: () => Promise.resolve(true),
	});
	return store;
}

describe('FriendsContainer', () => {
	beforeEach(() => {
		jest.mocked(apiErrorMessage).mockImplementation((_error, fallback) => fallback);
		jest.mocked(friendsApi.getMyPermissions).mockResolvedValue([]);
		jest.mocked(friendsApi.grantControl).mockResolvedValue(undefined);
		jest.mocked(friendsApi.revokeControl).mockResolvedValue(undefined);
		jest.mocked(friendsApi.searchUsers).mockResolvedValue([]);
		signIn('me');
	});

	it('shows only the skeleton while the friends load', async () => {
		jest.mocked(friendsApi.getFriends).mockReturnValue(new Promise(() => undefined));

		renderWithClient(<FriendsContainer />);

		expect(await screen.findByLabelText('Chargement')).toBeTruthy();
		expect(screen.queryByText(SEARCH_EMPTY)).toBeNull();
		expect(screen.queryByPlaceholderText('Rechercher un utilisateur...')).toBeNull();
	});

	it('opens the search once loaded without friends', async () => {
		jest.mocked(friendsApi.getFriends).mockResolvedValue([]);

		renderWithClient(<FriendsContainer />);

		expect(await screen.findByText(SEARCH_EMPTY)).toBeTruthy();
		expect(screen.getByPlaceholderText('Rechercher un utilisateur...')).toBeTruthy();
		expect(screen.queryByLabelText('Chargement')).toBeNull();
	});

	it('renders friends list and toggles control permissions', async () => {
		const friend = { id: 'f1', username: 'bob', displayName: 'Bob' };
		jest.mocked(friendsApi.getFriends).mockResolvedValue([friend]);
		jest.mocked(friendsApi.getMyPermissions).mockResolvedValue([]);

		const onNavigate = jest.fn();
		renderWithClient(<FriendsContainer onNavigateToProfile={onNavigate} />);

		expect(await screen.findByText('bob')).toBeTruthy();
		expect(screen.getByText('Bob')).toBeTruthy();
		expect(screen.getByText('Mes amis (1)')).toBeTruthy();

		fireEvent.press(screen.getByText('bob'));
		expect(onNavigate).toHaveBeenCalledWith('f1');

		const toggleSwitch = screen.getByRole('switch');
		fireEvent(toggleSwitch, 'valueChange', true);
		await waitFor(() => {
			expect(friendsApi.grantControl).toHaveBeenCalledWith('f1');
		});
	});

	it('shows the friends once the session signs in, instead of switching to the search', async () => {
		const session = signedOutSession();
		jest.mocked(friendsApi.getFriends).mockResolvedValue([BOB]);

		renderWithClient(<FriendsContainer />);
		act(() => {
			session.setState({
				user: { id: 'me', username: 'me' } as SessionView['user'],
				accessToken: 'access',
				isAuthenticated: true,
			});
		});

		expect(await screen.findByText('bob')).toBeTruthy();
		expect(screen.queryByPlaceholderText('Rechercher un utilisateur...')).toBeNull();
	});

	it('shows an error with a retry when the friends fail to load', async () => {
		jest
			.mocked(friendsApi.getFriends)
			.mockRejectedValueOnce(new Error('boom'))
			.mockResolvedValue([BOB]);

		renderWithClient(<FriendsContainer />);

		expect(await screen.findByText('Impossible de charger vos amis')).toBeTruthy();
		expect(screen.queryByText(SEARCH_EMPTY)).toBeNull();

		fireEvent.press(screen.getByText('Réessayer'));

		expect(await screen.findByText('bob')).toBeTruthy();
	});
});
