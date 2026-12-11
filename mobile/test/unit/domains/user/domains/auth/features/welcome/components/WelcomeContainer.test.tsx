import { Text } from '@/shared/features/theme/components/Text';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/domains/user/domains/auth/shared/features/auth-types/authTypes';
import { openExternalUrl } from '@/shared/features/external-links/openExternalUrl';
import { WelcomeContainer } from '@/domains/user/domains/auth/features/welcome/components/WelcomeContainer';
import { provideTheme } from '@test-support/provideTheme';

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);
jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(() => {
	process.env['EXPO_PUBLIC_BUILD_NUMBER'] = '42';
	process.env['EXPO_PUBLIC_COMMIT_SHA'] = 'a1b2c3d';
});

afterEach(() => {
	delete process.env['EXPO_PUBLIC_BUILD_NUMBER'];
	delete process.env['EXPO_PUBLIC_COMMIT_SHA'];
});

jest.mock('@/shared/features/external-links/openExternalUrl', () => ({
	openExternalUrl: jest.fn(),
}));

let mockLandingShown = false;
jest.mock('@/shared/features/platform/platformConfig', () => ({
	get LANDING_SHOWN() {
		return mockLandingShown;
	},
}));

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

const navigate = jest.fn();

function renderWelcome() {
	render(
		<WelcomeContainer
			{...({ navigation: { navigate }, route: {} } as unknown as Props)}
			backendUrlField={<Text>backend-url-field</Text>}
		/>,
	);
}

beforeEach(() => {
	jest.clearAllMocks();
	mockLandingShown = false;
});

describe('WelcomeContainer', () => {
	it('opens the register and login screens', () => {
		renderWelcome();

		fireEvent.press(screen.getByLabelText('Commencer'));
		fireEvent.press(screen.getByLabelText('Se connecter'));

		expect(navigate).toHaveBeenNthCalledWith(1, 'Register');
		expect(navigate).toHaveBeenNthCalledWith(2, 'Login');
	});

	it('shows the app build label', () => {
		renderWelcome();
		expect(screen.getByText('Zumik 1.0.0 (build 42 · a1b2c3d)')).toBeTruthy();
	});

	it('shows and hides the backend address field', () => {
		renderWelcome();
		expect(screen.queryByText('backend-url-field')).toBeNull();

		fireEvent.press(screen.getByLabelText('Serveur'));
		expect(screen.getByText('backend-url-field')).toBeTruthy();
		expect(screen.getByLabelText('Serveur').props.accessibilityState.expanded).toBe(true);

		fireEvent.press(screen.getByLabelText('Serveur'));
		expect(screen.queryByText('backend-url-field')).toBeNull();
	});

	it('opens the privacy policy without the landing on the phone app', () => {
		renderWelcome();
		expect(screen.queryByText('Fonctionnalités')).toBeNull();

		expect(screen.queryByText(/@/u)).toBeNull();

		fireEvent.press(screen.getByLabelText('Politique de confidentialité'));
		expect(navigate).toHaveBeenCalledWith('PrivacyPolicy');
	});

	it('presents the app and its download on the web, without a contact address', () => {
		mockLandingShown = true;
		renderWelcome();

		expect(screen.getByText('Playlist Editor')).toBeTruthy();
		expect(screen.getByText('Music Control Delegation')).toBeTruthy();

		fireEvent.press(screen.getByLabelText('Télécharger pour Android'));
		fireEvent.press(screen.getByLabelText('Code source'));
		expect(jest.mocked(openExternalUrl).mock.calls).toStrictEqual([
			['https://github.com/Elnop/music-room/releases/latest', expect.any(Function)],
			['https://github.com/Elnop/music-room', expect.any(Function)],
		]);

		fireEvent.press(screen.getByLabelText('Politique de confidentialité'));
		expect(navigate).toHaveBeenCalledWith('PrivacyPolicy');
	});
});
