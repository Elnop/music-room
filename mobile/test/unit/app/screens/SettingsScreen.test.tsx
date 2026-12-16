import { TEST_CACHE } from '@test-support/QueryConfig';
import { ScrollView, StyleSheet } from 'react-native';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { testTheme } from '@test-support/testThemeConfig';
import { SettingsScreen } from '@/app/screens/SettingsScreen';
import { subscriptionApi } from '@test-support/mocks/features/subscription/subscriptionApi';
import { BackendUrlFieldContainer } from '@test-support/mocks/features/shell/components/orchestrators/BackendUrlFieldContainer';
import { getAppVersion } from '@test-support/mocks/shared/features/backend/deviceService';
import { stubSession } from '@test-support/stubSession';
import { showError } from '@test-support/mocks/shared/features/theme/lib/toast';
import { provideTheme } from '@test-support/provideTheme';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

jest.mock('@/features/shell/components/orchestrators/BackendUrlFieldContainer', () =>
	require('@test-support/mocks/features/shell/components/orchestrators/BackendUrlFieldContainer'),
);

jest.mock('@/shared/features/backend/deviceService', () =>
	require('@test-support/mocks/shared/features/backend/deviceService'),
);

jest.mock('@/shared/features/backend/hooks/useSession', () =>
	require('@test-support/mocks/shared/features/backend/hooks/useSession'),
);

jest.mock('@/features/subscription/subscriptionApi', () =>
	require('@test-support/mocks/features/subscription/subscriptionApi'),
);

jest.mock('@/shared/features/theme/lib/toast', () =>
	require('@test-support/mocks/shared/features/theme/lib/toast'),
);

const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
	...jest.requireActual('@react-navigation/native'),
	useNavigation: () => ({ navigate: mockNavigate }),
}));

type Subscription = Awaited<ReturnType<typeof subscriptionApi.getSubscription>>;

const FREE: Subscription = { plan: 'free', premiumFeatures: ['playlist_cover'] };
const PREMIUM: Subscription = { ...FREE, plan: 'premium' };

let client: QueryClient;

function renderSettings() {
	render(
		<QueryClientProvider client={client}>
			<SettingsScreen />
		</QueryClientProvider>,
	);
}

beforeEach(() => {
	jest.clearAllMocks();
	client = new QueryClient({
		defaultOptions: {
			queries: { retry: false, ...TEST_CACHE },
			mutations: { ...TEST_CACHE },
		},
	});
	jest.mocked(subscriptionApi.getSubscription).mockResolvedValue(FREE);
	jest.mocked(BackendUrlFieldContainer).mockReturnValue(<></>);
	jest.mocked(getAppVersion).mockReturnValue('1.0.0');
	stubSession({ isAuthenticated: true });
});

afterEach(() => client.clear());

describe('SettingsContainer', () => {
	it('renders the subscription and server sections without a theme picker', async () => {
		renderSettings();
		expect(screen.getByText('Abonnement')).toBeTruthy();
		expect(screen.getByText('Serveur')).toBeTruthy();
		expect(screen.queryByText('Thème')).toBeNull();
		expect(await screen.findByText('Offre actuelle : Gratuite')).toBeTruthy();
		expect(screen.getByText("Simulation : aucun paiement n'est demandé.")).toBeTruthy();
	});

	it('switches to Premium and back', async () => {
		jest.mocked(subscriptionApi.changePlan).mockResolvedValueOnce(PREMIUM);
		renderSettings();
		await screen.findByText('Offre actuelle : Gratuite');

		fireEvent(screen.getByLabelText('Premium'), 'valueChange', true);
		expect(await screen.findByText('Offre actuelle : Premium')).toBeTruthy();
		expect(subscriptionApi.changePlan).toHaveBeenCalledWith('premium');

		jest.mocked(subscriptionApi.changePlan).mockResolvedValueOnce(FREE);
		await waitFor(() => expect(screen.getByLabelText('Premium').props['disabled']).toBeFalsy());
		fireEvent(screen.getByLabelText('Premium'), 'valueChange', false);
		expect(await screen.findByText('Offre actuelle : Gratuite')).toBeTruthy();
		expect(subscriptionApi.changePlan).toHaveBeenLastCalledWith('free');
	});

	it('puts the switch back and shows an error when the request fails', async () => {
		jest.mocked(subscriptionApi.changePlan).mockRejectedValueOnce(new Error('offline'));
		renderSettings();
		await screen.findByText('Offre actuelle : Gratuite');

		fireEvent(screen.getByLabelText('Premium'), 'valueChange', true);

		await waitFor(() => expect(showError).toHaveBeenCalledWith("Impossible de changer d'offre"));
		expect(screen.getByText('Offre actuelle : Gratuite')).toBeTruthy();
		expect(screen.getByLabelText('Premium').props['value']).toBe(false);
	});

	it('leaves breathing room under its last section', () => {
		renderSettings();
		expect(
			StyleSheet.flatten(screen.UNSAFE_getByType(ScrollView).props['contentContainerStyle']),
		).toStrictEqual({ paddingBottom: testTheme.spacing.xl });
	});

	it('opens the privacy policy', () => {
		renderSettings();
		fireEvent.press(screen.getByLabelText('Politique de confidentialité'));
		expect(mockNavigate).toHaveBeenCalledWith('PrivacyPolicy');
	});
});
