import { TEST_CACHE } from '@test-support/QueryConfig';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SearchContainer } from '@/features/search/components/SearchContainer';
import type { SoundCloudTrack } from '@/shared/features/tracks/types/soundcloudTypes';
import { testPlayback } from '@test-support/testPlaybackConfig';
import { searchApi } from '@test-support/mocks/features/search/searchApi';
import { provideTheme } from '@test-support/provideTheme';

const mockPlayListTrack = testPlayback.playListTrack;

jest.mock('@/features/search/searchApi', () =>
	require('@test-support/mocks/features/search/searchApi'),
);

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('@/shared/features/backend/deviceService', () =>
	require('@test-support/mocks/shared/features/backend/deviceService'),
);

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

jest.mock('@/shared/features/theme/lib/toast', () =>
	require('@test-support/mocks/shared/features/theme/lib/toast'),
);

function track(overrides: Partial<SoundCloudTrack>): SoundCloudTrack {
	return {
		id: 1,
		title: 'Song',
		duration: 30000,
		permalink_url: 'https://soundcloud.com/a/song',
		artwork_url: null,
		description: null,
		genre: null,
		user: {
			id: 10,
			username: 'artist',
			avatar_url: null,
			permalink_url: 'https://soundcloud.com/artist',
		},
		playable: true,
		...overrides,
	};
}

let queryClient: QueryClient;

async function renderScreen() {
	render(
		<QueryClientProvider client={queryClient}>
			<SearchContainer TrackActionsSheet={() => null} playback={testPlayback} />
		</QueryClientProvider>,
	);
	await act(async () => {});
}

beforeEach(() => {
	jest.clearAllMocks();
	queryClient = new QueryClient({
		defaultOptions: {
			queries: { retry: false, ...TEST_CACHE },
		},
	});
	jest.mocked(searchApi.searchTracks).mockResolvedValue([]);
});

afterEach(() => {
	queryClient.clear();
});

describe('SearchScreen loading and debounce (#307)', () => {
	it('shows the skeleton, not « Aucun titre trouvé », while the debounce is pending', async () => {
		await renderScreen();

		fireEvent.changeText(screen.getByPlaceholderText('Rechercher sur SoundCloud...'), 'daft');

		expect(screen.getByTestId('skeleton-list')).toBeTruthy();
		expect(screen.queryByText('Aucun titre trouvé')).toBeNull();
		expect(jest.mocked(searchApi.searchTracks)).not.toHaveBeenCalled();
	});

	it('says « Aucun titre trouvé » once the search returns nothing', async () => {
		jest.mocked(searchApi.searchTracks).mockResolvedValueOnce([]);
		await renderScreen();

		fireEvent.changeText(screen.getByPlaceholderText('Rechercher sur SoundCloud...'), 'daft');

		expect(await screen.findByText('Aucun titre trouvé', {}, { timeout: 2500 })).toBeTruthy();
		expect(jest.mocked(searchApi.searchTracks)).toHaveBeenCalledWith('daft');
		expect(screen.queryByTestId('skeleton-list')).toBeNull();
	});

	it('cancels the pending search when the field is cleared', async () => {
		await renderScreen();
		const input = screen.getByPlaceholderText('Rechercher sur SoundCloud...');

		fireEvent.changeText(input, 'daft');
		fireEvent.press(screen.getByLabelText('Effacer la recherche'));

		expect(jest.mocked(searchApi.searchTracks)).not.toHaveBeenCalled();
		expect(screen.queryByTestId('skeleton-list')).toBeNull();
	});
});

describe('SearchScreen preview badge and actions', () => {
	it('marks a preview-only track and leaves a full one alone', async () => {
		jest
			.mocked(searchApi.searchTracks)
			.mockResolvedValueOnce([
				track({ id: 1, title: 'Snip', policy: 'SNIP' }),
				track({ id: 2, title: 'Full', policy: 'ALLOW' }),
			]);
		await renderScreen();

		fireEvent.changeText(screen.getByPlaceholderText('Rechercher sur SoundCloud...'), 'sample');

		expect(await screen.findByText('Snip', {}, { timeout: 2500 })).toBeTruthy();
		expect(screen.getAllByText('Extrait')).toHaveLength(1);
		expect(screen.getByText('Full')).toBeTruthy();
	});

	it('plays track on press', async () => {
		const testTrack = track({ id: 42, title: 'Play Me' });
		jest.mocked(searchApi.searchTracks).mockResolvedValueOnce([testTrack]);
		await renderScreen();

		fireEvent.changeText(screen.getByPlaceholderText('Rechercher sur SoundCloud...'), 'play');

		expect(await screen.findByText('Play Me', {}, { timeout: 2500 })).toBeTruthy();

		fireEvent.press(screen.getByLabelText('Écouter Play Me par artist'));
		expect(mockPlayListTrack).toHaveBeenCalledWith(testTrack);
	});

	it('shows failure empty state with retry button when query fails', async () => {
		jest.mocked(searchApi.searchTracks).mockRejectedValueOnce(new Error('Network failure'));
		await renderScreen();

		fireEvent.changeText(screen.getByPlaceholderText('Rechercher sur SoundCloud...'), 'fail');

		expect(await screen.findByText('La recherche a échoué', {}, { timeout: 2500 })).toBeTruthy();
		expect(screen.getByText('Réessayer')).toBeTruthy();

		jest
			.mocked(searchApi.searchTracks)
			.mockResolvedValueOnce([track({ id: 99, title: 'Recovered' })]);
		fireEvent.press(screen.getByText('Réessayer'));

		expect(await screen.findByText('Recovered', {}, { timeout: 2500 })).toBeTruthy();
		expect(jest.mocked(searchApi.searchTracks)).toHaveBeenCalledTimes(2);
	});
});
