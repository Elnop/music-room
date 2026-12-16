import { TEST_CACHE } from '@test-support/QueryConfig';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MusicPreferencesContainer } from '@/domains/user/domains/profile/features/music-preferences/components/MusicPreferencesContainer';
import { privacyApi } from '@test-support/mocks/domains/user/domains/profile/shared/features/profile/lib/privacyApi';
import type { MusicGenre } from '@/shared/features/genres/genresTypes';
import { signIn } from '@test-support/signIn';
import { provideTheme } from '@test-support/provideTheme';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

jest.mock('@/shared/features/backend/lib/authSession', () =>
	require('@test-support/mocks/shared/features/backend/lib/authSession'),
);

jest.mock('@/domains/user/domains/profile/shared/features/profile/lib/privacyApi', () =>
	require('@test-support/mocks/domains/user/domains/profile/shared/features/profile/lib/privacyApi'),
);

const mockGoBack = jest.fn();
jest.mock('@react-navigation/native', () => ({
	useNavigation: () => ({ goBack: mockGoBack }),
}));

function renderLoaded(): Promise<void> {
	const client = new QueryClient({
		defaultOptions: {
			queries: { retry: false, ...TEST_CACHE },
			mutations: { retry: false, ...TEST_CACHE },
		},
	});
	render(
		<QueryClientProvider client={client}>
			<MusicPreferencesContainer />
		</QueryClientProvider>,
	);
	return screen.findByText(/Quels genres aimez-vous/u).then(() => undefined);
}

describe('MusicPreferencesScreen', () => {
	beforeEach(() => {
		signIn('me');
		jest.mocked(privacyApi.getMusicPreferences).mockResolvedValue({
			userId: 'me',
			genres: ['rock'] as MusicGenre[],
			updatedAt: '2026-10-01',
		});
		jest.mocked(privacyApi.updateMusicPreferences).mockResolvedValue({
			userId: 'me',
			genres: ['rock', 'pop'] as MusicGenre[],
			updatedAt: '2026-10-01',
		});
	});

	it('renders loaded genres and toggles a new genre', async () => {
		await renderLoaded();

		expect(screen.getByText('1/5 choisi')).toBeTruthy();

		fireEvent.press(screen.getByText('Pop'));
		expect(screen.getByText('2/5 choisis')).toBeTruthy();

		fireEvent.press(screen.getByText('Enregistrer'));
		await waitFor(() => {
			expect(privacyApi.updateMusicPreferences).toHaveBeenCalledWith({
				genres: ['rock', 'pop'],
			});
			expect(mockGoBack).toHaveBeenCalledWith();
		});
	});
});
