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
import { ResetPasswordContainer } from '@/domains/user/domains/auth/features/reset-password/components/ResetPasswordContainer';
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

type Props = NativeStackScreenProps<AuthStackParamList, 'ResetPassword'>;

const fetchMock = jest.fn();
const navigate = jest.fn();
let clear: () => void = noop;

function renderScreen(params?: object) {
	const props = { navigation: { navigate }, route: { params } } as unknown as Props;
	const { client } = renderWithQuery(<ResetPasswordContainer {...props} />);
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

const PARAMS = { email: 'a@example.com' };

function fill(password: string, confirmation = password) {
	fireEvent.changeText(screen.getAllByDisplayValue('')[0], '123456');
	fireEvent.changeText(screen.getByPlaceholderText('Saisissez le nouveau mot de passe'), password);
	fireEvent.changeText(screen.getByPlaceholderText('Saisissez-le à nouveau'), confirmation);
}

describe('ResetPasswordContainer', () => {
	it('resets the password, then goes back to the login screen', async () => {
		fetchMock.mockResolvedValue(ok({ message: 'reset' }));
		renderScreen(PARAMS);

		fill('NewSecret1');
		fireEvent.press(screen.getByLabelText('Réinitialiser le mot de passe'));

		await waitFor(() =>
			expect(showSuccess).toHaveBeenCalledWith('Mot de passe réinitialisé avec succès'),
		);
		expect(request().body).toStrictEqual({
			email: 'a@example.com',
			code: '123456',
			newPassword: 'NewSecret1',
		});
		await waitFor(() => expect(navigate).toHaveBeenCalledWith('Login'), { timeout: 3000 });
	});

	it('checks the new password before any request', () => {
		renderScreen(PARAMS);

		fill('NewSecret1', 'Other1');
		fireEvent.press(screen.getByLabelText('Réinitialiser le mot de passe'));

		expect(screen.getByText('Les mots de passe ne correspondent pas')).toBeTruthy();
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it('shows the failure of a wrong code', async () => {
		fetchMock.mockResolvedValue(fail(400, 'INVALID_RESET_CODE'));
		renderScreen(PARAMS);

		fill('NewSecret1');
		fireEvent.press(screen.getByLabelText('Réinitialiser le mot de passe'));

		expect(await screen.findByText('Code de réinitialisation incorrect ou expiré')).toBeTruthy();
		expect(navigate).not.toHaveBeenCalled();
	});

	it('waits the remaining time when a code was sent recently', async () => {
		fetchMock.mockResolvedValue(ok({ canResend: false, remainingSeconds: 42 }));
		renderScreen(PARAMS);

		fireEvent.press(screen.getByLabelText('Renvoyer le code'));

		expect(await screen.findByText('Renvoyer dans 42 s')).toBeTruthy();
		expect(fetchMock).toHaveBeenCalledTimes(1);
		expect(request().url).toMatch(/\/reset-password\/can-resend\?email=a%40example\.com$/u);
	});

	it('sends a new code when allowed', async () => {
		fetchMock
			.mockResolvedValueOnce(ok({ canResend: true, remainingSeconds: 0 }))
			.mockResolvedValueOnce(ok({ message: 'sent' }));
		renderScreen(PARAMS);

		fireEvent.press(screen.getByLabelText('Renvoyer le code'));

		expect(await screen.findByText('Renvoyer dans 60 s')).toBeTruthy();
		expect(showSuccess).toHaveBeenCalledWith('Code renvoyé à votre email');
		expect(request(1).url).toMatch(/\/api\/auth\/forgot-password$/u);
	});

	it('shows a toast and the failure when the new code cannot be sent', async () => {
		fetchMock
			.mockResolvedValueOnce(ok({ canResend: true, remainingSeconds: 0 }))
			.mockResolvedValueOnce(fail(500, 'INTERNAL_ERROR'));
		renderScreen(PARAMS);

		fireEvent.press(screen.getByLabelText('Renvoyer le code'));

		await waitFor(() => expect(showError).toHaveBeenCalledWith('Échec envoi du code. Réessayez.'));
		expect(
			await screen.findByText('Le serveur a rencontré un problème. Réessayez plus tard.'),
		).toBeTruthy();
	});
});
