import { fireEvent, screen } from '@testing-library/react-native';
import { ApiError } from '@/shared/features/backend/lib/ApiError';
import { friendsApi } from '@/domains/user/domains/friends/shared/features/follows/friendsApi';
import type { RecommendedProfile } from '@/domains/user/domains/friends/shared/features/friends-types/friendsTypes';
import { renderWithClient } from '@test-support/renderWithClient';
import { signIn } from '@test-support/signIn';
import { SimilarProfilesContainer } from '@/domains/user/domains/friends/features/similar-profiles/components/SimilarProfilesContainer';

jest.mock('@/shared/features/backend/lib/authSession', () =>
	require('@test-support/mocks/shared/features/backend/lib/authSession'),
);
jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@/shared/features/backend/deviceService', () => ({ getAppVersion: () => '1.2.3' }));
jest.mock('socket.io-client', () => ({ io: jest.fn() }));

jest.mock('@/shared/features/theme/hooks/useTheme', () => {
	const { originalTheme } = jest.requireActual('@/features/shell/configs/originalThemeConfig');
	return { useTheme: () => ({ theme: originalTheme }) };
});

const mockTabNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
	useNavigation: () => ({ navigate: jest.fn(), getParent: () => ({ navigate: mockTabNavigate }) }),
}));

jest.mock('@/domains/user/domains/friends/shared/features/follows/friendsApi', () => ({
	friendsApi: { getRecommendations: jest.fn() },
}));

const PEARL: RecommendedProfile = {
	id: 'u-pearl',
	username: 'pearl',
	displayName: 'Perle',
	commonGenres: ['pop', 'rnb'],
	score: 0.5,
};
const PUFF: RecommendedProfile = {
	id: 'u-puff',
	username: 'mrspuff',
	commonGenres: ['rock'],
	score: 0.25,
};

const recommendations = jest.mocked(friendsApi.getRecommendations);

describe('SimilarProfilesContainer', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		signIn('me');
	});

	it('lists the profiles without their genres and opens one in the friends tab', async () => {
		recommendations.mockResolvedValue({ hasPreferences: true, profiles: [PEARL, PUFF] });

		const { client } = renderWithClient(<SimilarProfilesContainer />);

		expect(await screen.findByText('Perle')).toBeTruthy();
		expect(screen.queryByText('Pop · R&B')).toBeNull();
		expect(screen.getByText('mrspuff')).toBeTruthy();
		fireEvent.press(screen.getByLabelText('Perle, goûts en commun : Pop · R&B'));
		expect(mockTabNavigate).toHaveBeenCalledWith('FriendsTab', {
			screen: 'UserProfile',
			params: { userId: 'u-pearl' },
			initial: false,
		});
		client.clear();
	});

	it('invites a user without genres to choose some', async () => {
		recommendations.mockResolvedValue({ hasPreferences: false, profiles: [] });

		const { client } = renderWithClient(<SimilarProfilesContainer />);

		fireEvent.press(await screen.findByText('Choisir mes genres'));
		expect(mockTabNavigate).toHaveBeenCalledWith('ProfileTab', {
			screen: 'MusicPreferences',
			initial: false,
		});
		client.clear();
	});

	it('says when no profile shares a genre', async () => {
		recommendations.mockResolvedValue({ hasPreferences: true, profiles: [] });

		const { client } = renderWithClient(<SimilarProfilesContainer />);

		expect(await screen.findByText('Aucun profil aux goûts proches pour le moment')).toBeTruthy();
		client.clear();
	});

	it('offers a retry when the suggestions fail to load', async () => {
		recommendations
			.mockRejectedValueOnce(new ApiError('Bad request', 'VALIDATION_ERROR', undefined, 400))
			.mockResolvedValue({ hasPreferences: true, profiles: [PUFF] });

		const { client } = renderWithClient(<SimilarProfilesContainer />);

		expect(await screen.findByText('Impossible de charger les suggestions')).toBeTruthy();
		fireEvent.press(screen.getByText('Réessayer'));
		expect(await screen.findByText('mrspuff')).toBeTruthy();
		client.clear();
	});
});
