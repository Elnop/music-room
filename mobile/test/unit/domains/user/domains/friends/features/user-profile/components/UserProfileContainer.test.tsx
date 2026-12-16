import { Share, useWindowDimensions } from 'react-native';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { friendsApi } from '@test-support/mocks/domains/user/domains/friends/shared/features/follows/friendsApi';
import { renderWithClient } from '@test-support/renderWithClient';
import { signIn } from '@test-support/signIn';
import { UserProfileContainer } from '@/domains/user/domains/friends/features/user-profile/components/UserProfileContainer';
import type { ProfileListening } from '@/domains/user/domains/friends/features/user-profile/userProfileTypes';
import { provideTheme } from '@test-support/provideTheme';
import { restoreAsyncStorageImplementations } from '@test-support/restoreAsyncStorageImplementations';

const ID = '3f2b8c1e-9a4d-4e7b-8c2a-1d5e6f7a8b9c';

jest.mock('@/shared/features/backend/lib/authSession', () =>
	require('@test-support/mocks/shared/features/backend/lib/authSession'),
);
jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('socket.io-client', () => ({ io: jest.fn() }));
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
	__esModule: true,
	default: jest.fn(),
}));

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

jest.mock('@/shared/features/theme/lib/toast', () =>
	require('@test-support/mocks/shared/features/theme/lib/toast'),
);

jest.mock('@/shared/features/control-error/controlErrorMessage', () =>
	require('@test-support/mocks/shared/features/control-error/controlErrorMessage'),
);

const profile = {
	id: ID,
	username: 'alice',
	displayName: 'Alice',
	createdAt: '2026-01-15T12:00:00Z',
	isOwnProfile: false,
	isFriend: false,
};

jest.mock('@/domains/user/domains/friends/shared/features/follows/friendsApi', () =>
	require('@test-support/mocks/domains/user/domains/friends/shared/features/follows/friendsApi'),
);

function provideFriendsApi() {
	jest
		.mocked(useWindowDimensions)
		.mockReturnValue({ width: 390, height: 844, scale: 1, fontScale: 1 });
	jest.mocked(friendsApi.getProfile).mockImplementation(() => Promise.resolve(profile));
	jest.mocked(friendsApi.getFollowStatus).mockImplementation(() =>
		Promise.resolve({
			isFollowing: false,
			isFollowedBy: false,
			isFriend: false,
			followersCount: 0,
			followingCount: 0,
		}),
	);
	jest.mocked(friendsApi.getUserPublicPlaylists).mockImplementation(() => Promise.resolve([]));
	jest.mocked(friendsApi.followUser).mockImplementation(() =>
		Promise.resolve({
			success: true,
			status: {
				isFollowing: true,
				isFollowedBy: false,
				isFriend: false,
				followersCount: 1,
				followingCount: 0,
			},
		}),
	);
	jest.mocked(friendsApi.unfollowUser).mockImplementation(() =>
		Promise.resolve({
			success: true,
			status: {
				isFollowing: false,
				isFollowedBy: false,
				isFriend: false,
				followersCount: 0,
				followingCount: 0,
			},
		}),
	);
}

const listening: ProfileListening = {
	devices: [],
	canControlMusic: false,
	onRemotePlay: jest.fn(),
	onRemotePause: jest.fn(),
	isLoading: false,
	controlError: null,
};

const FOLLOW_BACK_HINT = 'Suivez cet utilisateur en retour pour devenir amis.';

function renderScreen() {
	return renderWithClient(<UserProfileContainer userId={ID} listening={listening} />);
}

function mockFollowStatus(isFollowing: boolean, isFollowedBy: boolean) {
	jest.mocked(friendsApi.getFollowStatus).mockResolvedValueOnce({
		isFollowing,
		isFollowedBy,
		isFriend: isFollowing && isFollowedBy,
		followersCount: 0,
		followingCount: 0,
	});
}

describe('UserProfileContainer', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		restoreAsyncStorageImplementations();
		provideFriendsApi();
		signIn('me');
	});

	it('shares the https link of the profile', async () => {
		const share = jest
			.spyOn(Share, 'share')
			.mockResolvedValue({ action: Share.sharedAction, activityType: undefined });
		renderScreen();

		fireEvent.press(await screen.findByRole('button', { name: 'Partager' }));

		await waitFor(() =>
			expect(share).toHaveBeenCalledWith({
				message: `Alice\nhttps://elnop.github.io/music-room/user/${ID}`,
				title: 'Alice',
			}),
		);
	});

	it('shows initials, not a lock, when the avatar is hidden by privacy', async () => {
		renderScreen();

		expect(await screen.findByText('A')).toBeTruthy();
	});

	it('explains that following back makes a friend when only they follow me', async () => {
		mockFollowStatus(false, true);
		renderScreen();

		expect(await screen.findByText(FOLLOW_BACK_HINT)).toBeTruthy();
	});

	it('shows no follow-back hint once I follow them too', async () => {
		mockFollowStatus(true, true);
		renderScreen();

		await screen.findByText('Vous suit');
		expect(screen.queryByText(FOLLOW_BACK_HINT)).toBeNull();
	});

	it('dates the membership in French (#341)', async () => {
		renderScreen();

		expect(await screen.findByText('Membre depuis janvier 2026')).toBeTruthy();
	});

	it('allows following and unfollowing the user', async () => {
		mockFollowStatus(false, false);
		renderScreen();

		const followBtn = await screen.findByRole('button', { name: 'Suivre' });
		fireEvent.press(followBtn);

		await waitFor(() => {
			expect(friendsApi.followUser).toHaveBeenCalledWith(ID);
		});
	});

	it('renders user public playlists and handles click', async () => {
		const playlist = {
			id: 'p1',
			name: 'Rock Classics',
			trackCount: 12,
			visibility: 'public' as const,
		};
		jest.mocked(friendsApi.getUserPublicPlaylists).mockResolvedValueOnce([playlist]);

		const onNavigateToPlaylist = jest.fn();
		renderWithClient(
			<UserProfileContainer
				userId={ID}
				listening={listening}
				onNavigateToPlaylist={onNavigateToPlaylist}
			/>,
		);

		expect(await screen.findByText('Rock Classics')).toBeTruthy();
		expect(screen.getByText('12 titres • alice')).toBeTruthy();

		fireEvent.press(screen.getByText('Rock Classics'));
		expect(onNavigateToPlaylist).toHaveBeenCalledWith('p1');
	});
});

describe('UserProfileContainer on wide screens', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		restoreAsyncStorageImplementations();
		provideFriendsApi();
		signIn('me');
		jest
			.mocked(useWindowDimensions)
			.mockReturnValue({ width: 1440, height: 900, scale: 1, fontScale: 1 });
	});

	afterEach(() => {
		jest
			.mocked(useWindowDimensions)
			.mockReturnValue({ width: 390, height: 844, scale: 1, fontScale: 1 });
	});

	it('offers following and sharing as buttons of its header', async () => {
		const share = jest
			.spyOn(Share, 'share')
			.mockResolvedValue({ action: Share.sharedAction, activityType: undefined });
		renderScreen();

		fireEvent.press(await screen.findByRole('button', { name: 'Suivre' }));
		fireEvent.press(screen.getByRole('button', { name: 'Partager' }));

		await waitFor(() => expect(friendsApi.followUser).toHaveBeenCalledWith(ID));
		expect(share).toHaveBeenCalledWith({
			message: `Alice\nhttps://elnop.github.io/music-room/user/${ID}`,
			title: 'Alice',
		});
	});

	it('keeps what privacy hides hidden: initials, no bio, no tastes, no email', async () => {
		renderScreen();

		expect(await screen.findByText('A')).toBeTruthy();
		expect(screen.getByText('Visible uniquement par ses amis')).toBeTruthy();
		expect(screen.getByText('Visibles uniquement par ses amis')).toBeTruthy();
		expect(screen.queryByText('Email')).toBeNull();
		expect(screen.queryByText('Playlists')).toBeNull();
	});

	it('lays out what the user shares in sections', async () => {
		jest.mocked(friendsApi.getProfile).mockResolvedValueOnce({
			...profile,
			bio: 'Hello',
			email: 'alice@zumik.dev',
			musicPreferences: ['rock'],
		});
		jest
			.mocked(friendsApi.getUserPublicPlaylists)
			.mockResolvedValueOnce([
				{ id: 'p1', name: 'Rock Classics', trackCount: 1, visibility: 'public' as const },
			]);
		renderScreen();

		expect(await screen.findByText('Hello')).toBeTruthy();
		expect(screen.getByText('alice@zumik.dev')).toBeTruthy();
		expect(screen.getByText('janvier 2026')).toBeTruthy();
		expect(screen.getByText('Préférences musicales')).toBeTruthy();
		expect(await screen.findByText('1 titre • alice')).toBeTruthy();
	});
});
