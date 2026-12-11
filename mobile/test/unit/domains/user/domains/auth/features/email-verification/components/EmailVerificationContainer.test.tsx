import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { authStore } from '@/domains/user/domains/auth/shared/features/sign-in/authStore';
import type { AuthStackParamList } from '@/domains/user/domains/auth/shared/features/auth-types/authTypes';
import { resetBackendUrl } from '@/shared/features/backend/lib/backendUrl';
import { showError, showSuccess } from '@test-support/mocks/shared/features/theme/lib/toast';
import { logger } from '@/shared/features/logging/logger';
import { renderWithQuery } from '@test-support/renderWithQuery';
import { fail, ok } from '@test-support/fetchResponses';
import { EmailVerificationContainer } from '@/domains/user/domains/auth/features/email-verification/components/EmailVerificationContainer';
import { noop } from '@test-support/noop';
import { provideTheme } from '@test-support/provideTheme';
import { restoreAsyncStorageImplementations } from '@test-support/restoreAsyncStorageImplementations';

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);
jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@/domains/user/domains/auth/shared/features/sign-in/lib/googleSignIn', () => ({
	signInWithGoogle: jest.fn(),
}));
jest.mock('@/domains/user/domains/auth/shared/features/sign-in/lib/facebookSignIn', () => ({
	signInWithFacebook: jest.fn(),
}));
jest.mock('socket.io-client', () => ({ io: jest.fn() }));
jest.mock('@/shared/features/theme/lib/toast', () =>
	require('@test-support/mocks/shared/features/theme/lib/toast'),
);

type Props = NativeStackScreenProps<AuthStackParamList, 'EmailVerification'>;

const fetchMock = jest.fn();
const navigate = jest.fn();
const user = { id: 'user-a', email: 'a@example.com', username: 'alice' };
const session = { accessToken: 'access', refreshToken: 'refresh', expiresIn: 3600, expiresAt: 9e9 };
let clear: () => void = noop;

function renderScreen(params?: object) {
	const props = { navigation: { navigate }, route: { params } } as unknown as Props;
	const { client } = renderWithQuery(<EmailVerificationContainer {...props} />);
	clear = () => client.clear();
}

function request(index = 0): { url: string; body: unknown } {
	const [url, init] = fetchMock.mock.calls[index] as [string, RequestInit];
	return { url, body: init.body ? JSON.parse(init.body as string) : undefined };
}

beforeEach(async () => {
	restoreAsyncStorageImplementations();
	provideTheme();
	jest.spyOn(logger, 'error').mockImplementation(() => undefined);
	globalThis.fetch = fetchMock as unknown as typeof fetch;
	fetchMock.mockReset();
	navigate.mockReset();
	jest.mocked(showError).mockReset();
	jest.mocked(showSuccess).mockReset();
	await AsyncStorage.clear();
	await resetBackendUrl();
	authStore.setState({ user: null, accessToken: null, isAuthenticated: false });
});

afterEach(() => {
	clear();
	jest.restoreAllMocks();
});

const PARAMS = { userId: 'user-a', email: 'a@example.com' };

function typeCode(code: string) {
	fireEvent.changeText(screen.getAllByDisplayValue('')[0], code);
}

describe('EmailVerificationContainer', () => {
	it('verifies a complete code at once and signs in', async () => {
		fetchMock.mockResolvedValue(ok({ user, session }));
		renderScreen(PARAMS);

		expect(screen.getByText('a@example.com')).toBeTruthy();
		typeCode('123456');

		await waitFor(() => expect(authStore.getState().isAuthenticated).toBe(true));
		expect(request().url).toMatch(/\/api\/auth\/verify-email$/u);
		expect(request().body).toStrictEqual({ userId: 'user-a', code: '123456' });
	});

	it('shows the error and empties the boxes after a wrong code', async () => {
		fetchMock.mockResolvedValue(fail(400, 'INVALID_CODE'));
		renderScreen(PARAMS);

		typeCode('123456');

		expect(await screen.findByText('Code de vérification incorrect')).toBeTruthy();
		expect(screen.getAllByDisplayValue('')).toHaveLength(6);
		expect(screen.getByLabelText('Vérifier')).toBeDisabled();
	});

	it('sends a new code, then waits before the next one', async () => {
		fetchMock.mockResolvedValue(ok({ message: 'sent' }));
		renderScreen(PARAMS);

		fireEvent.press(screen.getByLabelText('Renvoyer le code'));

		expect(await screen.findByText('Renvoyer dans 60 s')).toBeTruthy();
		expect(showSuccess).toHaveBeenCalledWith('Code renvoyé. Vérifiez votre email.');
		expect(request().url).toMatch(/\/api\/auth\/resend-verification$/u);
		expect(request().body).toStrictEqual(PARAMS);
	});

	it('shows why a new code could not be sent', async () => {
		fetchMock.mockResolvedValue(fail(429, 'RESEND_COOLDOWN'));
		renderScreen(PARAMS);

		fireEvent.press(screen.getByLabelText('Renvoyer le code'));

		expect(
			await screen.findByText('Patientez un instant avant de redemander un code.'),
		).toBeTruthy();
		expect(screen.getByText('Renvoyer le code')).toBeTruthy();
	});

	it('goes back to the login screen', () => {
		renderScreen(PARAMS);

		fireEvent.press(screen.getByLabelText('Retour à la connexion'));

		expect(navigate).toHaveBeenCalledWith('Login');
	});
});
