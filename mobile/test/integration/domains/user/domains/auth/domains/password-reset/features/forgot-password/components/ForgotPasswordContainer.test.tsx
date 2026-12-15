import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { authStore } from '@/domains/user/domains/auth/shared/features/auth-client/authStore';
import { showError, showSuccess } from '@test-support/mocks/shared/features/theme/lib/toast';
import { renderWithQuery } from '@test-support/renderWithQuery';
import { fail, ok } from '@test-support/fetchResponses';
import { ForgotPasswordContainer } from '@/domains/user/domains/auth/domains/password-reset/features/forgot-password/components/ForgotPasswordContainer';
import { noop } from '@test-support/noop';
import { provideTheme } from '@test-support/provideTheme';
import { restoreAsyncStorageImplementations } from '@test-support/restoreAsyncStorageImplementations';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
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
jest.mock('socket.io-client', () => ({ io: jest.fn() }));
jest.mock('@/shared/features/theme/lib/toast', () =>
	require('@test-support/mocks/shared/features/theme/lib/toast'),
);

type Props = NativeStackScreenProps<AppRoutes, 'ForgotPassword'>;

const fetchMock = jest.fn();
const navigate = jest.fn();
let clear: () => void = noop;

function renderScreen(params?: object) {
	const props = { navigation: { navigate }, route: { params } } as unknown as Props;
	const { client } = renderWithQuery(<ForgotPasswordContainer {...props} />);
	clear = () => client.clear();
}

function request(index = 0): { url: string; body: unknown } {
	const [url, init] = fetchMock.mock.calls[index] as [string, RequestInit];
	return { url, body: init.body ? JSON.parse(init.body as string) : undefined };
}

beforeEach(async () => {
	restoreAsyncStorageImplementations();
	provideTheme();
	jest.spyOn(console, 'error').mockImplementation(() => undefined);
	globalThis.fetch = fetchMock as unknown as typeof fetch;
	fetchMock.mockReset();
	navigate.mockReset();
	jest.mocked(showError).mockReset();
	jest.mocked(showSuccess).mockReset();
	await AsyncStorage.clear();
	authStore.setState({ user: null, accessToken: null, isAuthenticated: false });
});

afterEach(() => {
	clear();
	jest.restoreAllMocks();
});

describe('ForgotPasswordContainer', () => {
	it('sends the code to the prefilled email and opens the new password screen', async () => {
		fetchMock.mockResolvedValue(ok({ message: 'sent' }));
		renderScreen({ email: 'a@example.com' });

		fireEvent.press(screen.getByLabelText('Envoyer le code'));

		await waitFor(() =>
			expect(navigate).toHaveBeenCalledWith('ResetPassword', { email: 'a@example.com' }),
		);
		expect(request().url).toMatch(/\/api\/auth\/forgot-password$/u);
		expect(request().body).toStrictEqual({ email: 'a@example.com' });
	});

	it('refuses an invalid email without a request', () => {
		renderScreen();

		fireEvent.changeText(screen.getByPlaceholderText('vous@exemple.com'), 'nope');
		fireEvent.press(screen.getByLabelText('Envoyer le code'));

		expect(screen.getByText('Saisissez un email valide')).toBeTruthy();
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it('shows the failure in the form', async () => {
		fetchMock.mockResolvedValue(fail(500, 'INTERNAL_ERROR'));
		renderScreen({ email: 'a@example.com' });

		fireEvent.press(screen.getByLabelText('Envoyer le code'));

		expect(
			await screen.findByText('Le serveur a rencontré un problème. Réessayez plus tard.'),
		).toBeTruthy();
		expect(navigate).not.toHaveBeenCalled();
	});

	it('links to the login screen', () => {
		renderScreen();

		fireEvent.press(screen.getByLabelText('Se connecter'));

		expect(navigate).toHaveBeenCalledWith('Login');
	});
});
