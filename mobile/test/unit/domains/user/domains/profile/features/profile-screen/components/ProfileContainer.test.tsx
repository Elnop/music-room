import type { ReactElement } from 'react';
import { Alert, useWindowDimensions } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ProfileContainer } from '@/domains/user/domains/profile/features/profile-screen/components/ProfileContainer';
import { logout } from '@test-support/mocks/domains/user/domains/profile/shared/features/profile/lib/sessionActions';
import {
	useUserMusicPreferences,
	useUserStats,
} from '@test-support/mocks/domains/user/domains/profile/shared/features/profile/hooks/useProfileQueries';
import { provideTheme } from '@test-support/provideTheme';
import { signIn } from '@test-support/signIn';

const mockNavigate = jest.fn();
const mockSetOptions = jest.fn();

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

jest.mock('@react-navigation/native', () => ({
	useNavigation: () => ({ navigate: mockNavigate, setOptions: mockSetOptions }),
	useFocusEffect: jest.fn(),
}));

const profile = {
	displayName: 'Bob',
	email: 'bob@example.com',
	createdAt: '2026-10-01',
};

jest.mock('@/shared/features/backend/lib/authSession', () =>
	require('@test-support/mocks/shared/features/backend/lib/authSession'),
);
jest.mock('@/domains/user/domains/profile/shared/features/profile/lib/sessionActions', () =>
	require('@test-support/mocks/domains/user/domains/profile/shared/features/profile/lib/sessionActions'),
);

jest.mock('@/domains/user/domains/profile/shared/features/profile/hooks/useProfileQueries', () =>
	require('@test-support/mocks/domains/user/domains/profile/shared/features/profile/hooks/useProfileQueries'),
);

jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
	__esModule: true,
	default: jest.fn(),
}));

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

type AlertButtons = Parameters<typeof Alert.alert>[2];

type MusicPreferencesQuery = ReturnType<typeof useUserMusicPreferences>;
type StatsQuery = ReturnType<typeof useUserStats>;

beforeEach(() => {
	jest
		.mocked(useWindowDimensions)
		.mockReturnValue({ width: 390, height: 844, scale: 1, fontScale: 1 });
	signIn('me', { username: 'bob', ...profile });
	jest.mocked(logout).mockResolvedValue(undefined);
	jest.mocked(useUserMusicPreferences).mockReturnValue({
		data: { genres: [] },
		refetch: jest.fn(),
	} as unknown as MusicPreferencesQuery);
	jest.mocked(useUserStats).mockReturnValue({
		data: { followersCount: 0, followingCount: 0 },
		refetch: jest.fn(),
	} as unknown as StatsQuery);
});

describe('ProfileScreen logout', () => {
	beforeEach(() => {
		jest.spyOn(Alert, 'alert').mockImplementation(() => {});
	});

	function pressLogout(): AlertButtons {
		render(<ProfileContainer />);
		fireEvent.press(screen.getByText('Se déconnecter'));
		expect(Alert.alert).toHaveBeenCalledWith('Se déconnecter ?', expect.any(String), [
			expect.objectContaining({ text: 'Annuler', style: 'cancel' }),
			expect.objectContaining({ text: 'Se déconnecter', style: 'destructive' }),
		]);
		return (Alert.alert as jest.Mock).mock.calls[0][2];
	}

	it('asks for confirmation instead of logging out on the first tap', () => {
		pressLogout();
		expect(logout).not.toHaveBeenCalled();
	});

	it('logs out once confirmed', () => {
		const buttons = pressLogout();
		buttons?.find((b) => b.text === 'Se déconnecter')?.onPress?.();
		expect(logout).toHaveBeenCalledTimes(1);
	});

	it('stays signed in when cancelled', () => {
		const buttons = pressLogout();
		buttons?.find((b) => b.text === 'Annuler')?.onPress?.();
		expect(logout).not.toHaveBeenCalled();
	});
});

describe('ProfileScreen header', () => {
	function renderHeader() {
		render(<ProfileContainer />);
		const { headerRight } = mockSetOptions.mock.calls.at(-1)[0] as {
			headerRight: () => ReactElement;
		};
		render(headerRight());
	}

	it('opens the profile editor from the pencil', () => {
		renderHeader();
		fireEvent.press(screen.getByRole('button', { name: 'Modifier le profil' }));
		expect(mockNavigate).toHaveBeenCalledWith('EditProfile');
	});

	it('opens the settings from the gear', () => {
		renderHeader();
		fireEvent.press(screen.getByRole('button', { name: 'Réglages' }));
		expect(mockNavigate).toHaveBeenCalledWith('Settings');
	});
});

describe('ProfileScreen build label', () => {
	it('shows the installed build at the bottom of the profile, as its only version', () => {
		render(<ProfileContainer />);
		expect(screen.getByText('Zumik 1.0.0 (build 42 · a1b2c3d)')).toBeTruthy();
		expect(screen.queryByText('Zumik v1.0.0')).toBeNull();
	});
});

describe('ProfileScreen on wide screens', () => {
	beforeEach(() => {
		jest
			.mocked(useWindowDimensions)
			.mockReturnValue({ width: 1440, height: 900, scale: 1, fontScale: 1 });
	});

	afterEach(() => {
		jest
			.mocked(useWindowDimensions)
			.mockReturnValue({ width: 390, height: 844, scale: 1, fontScale: 1 });
	});

	it('offers editing and settings as buttons of its own header', () => {
		render(<ProfileContainer />);
		fireEvent.press(screen.getByRole('button', { name: 'Modifier le profil' }));
		fireEvent.press(screen.getByRole('button', { name: 'Réglages' }));
		expect(mockNavigate.mock.calls).toStrictEqual([['EditProfile'], ['Settings']]);
	});

	it('shows a single version label, the build one', () => {
		render(<ProfileContainer />);
		expect(screen.getByText('Zumik 1.0.0 (build 42 · a1b2c3d)')).toBeTruthy();
		expect(screen.queryByText('Zumik v1.0.0')).toBeNull();
	});
});
