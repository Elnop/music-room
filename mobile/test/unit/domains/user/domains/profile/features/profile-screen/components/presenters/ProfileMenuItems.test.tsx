import { fireEvent, render, screen } from '@testing-library/react-native';
import { ProfileMenuItems } from '@/domains/user/domains/profile/features/profile-screen/components/presenters/ProfileMenuItems';
import { provideTheme } from '@test-support/provideTheme';

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

describe('ProfileMenuItems', () => {
	it('offers the linked accounts, the browser included', () => {
		const onLinkedAccounts = jest.fn();
		render(
			<ProfileMenuItems
				actions={{
					isLoggingOut: false,
					onEditProfile: jest.fn(),
					onSettings: jest.fn(),
					onMusicPreferences: jest.fn(),
					onPrivacySettings: jest.fn(),
					onLinkedAccounts,
					onMyDevices: jest.fn(),
					onConfirmLogout: jest.fn(),
				}}
			/>,
		);

		fireEvent.press(screen.getByLabelText('Comptes liés'));

		expect(onLinkedAccounts).toHaveBeenCalledTimes(1);
	});
});
