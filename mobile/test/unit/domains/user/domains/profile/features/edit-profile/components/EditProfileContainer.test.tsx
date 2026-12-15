import { Alert } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { EditProfileContainer } from '@/domains/user/domains/profile/features/edit-profile/components/EditProfileContainer';
import type { SessionUser } from '@/shared/features/backend/types/sessionTypes';
import { useAvatarPicker } from '@test-support/mocks/domains/user/domains/profile/features/edit-profile/hooks/useAvatarPicker';
import { useUpdateProfileMutation } from '@test-support/mocks/domains/user/domains/profile/shared/features/profile/hooks/useProfileMutations';
import { provideTheme } from '@test-support/provideTheme';
import { signIn } from '@test-support/signIn';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

jest.mock('@react-navigation/native', () => ({
	useNavigation: () => ({ goBack: jest.fn() }),
}));

jest.mock('@/shared/features/backend/lib/authSession', () =>
	require('@test-support/mocks/shared/features/backend/lib/authSession'),
);
jest.mock('@/domains/user/domains/profile/features/edit-profile/hooks/useAvatarPicker', () =>
	require('@test-support/mocks/domains/user/domains/profile/features/edit-profile/hooks/useAvatarPicker'),
);

jest.mock('@/domains/user/domains/profile/shared/features/profile/hooks/useProfileMutations', () =>
	require('@test-support/mocks/domains/user/domains/profile/shared/features/profile/hooks/useProfileMutations'),
);

type UpdateProfileMutation = ReturnType<typeof useUpdateProfileMutation>;

const pickAndUpload = jest.fn();
const remove = jest.fn();

function provideAvatarPicker(isUploading: boolean) {
	jest.mocked(useAvatarPicker).mockReturnValue({ isUploading, pickAndUpload, remove });
}

function signInBob(profile: Partial<SessionUser> = {}) {
	signIn('me', { username: 'bob', displayName: 'Bob', createdAt: '2026-10-01', ...profile });
}

type AlertButtons = NonNullable<Parameters<typeof Alert.alert>[2]>;

function openMenu(): AlertButtons {
	render(<EditProfileContainer />);
	fireEvent.press(screen.getByText('Changer la photo'));
	expect(Alert.alert).toHaveBeenCalledWith(
		'Photo de profil',
		expect.any(String),
		expect.any(Array),
	);
	return (Alert.alert as jest.Mock).mock.calls[0][2] as AlertButtons;
}

describe('EditProfileScreen profile photo (#351)', () => {
	beforeEach(() => {
		jest.spyOn(Alert, 'alert').mockImplementation(() => {});
		provideAvatarPicker(false);
		signInBob();
		jest.mocked(useUpdateProfileMutation).mockReturnValue({
			mutateAsync: jest.fn(),
			isPending: false,
		} as unknown as UpdateProfileMutation);
	});

	it('offers gallery, camera and cancel when there is no photo', () => {
		const buttons = openMenu();
		expect(buttons.map((b) => b.text)).toStrictEqual(['Galerie', 'Appareil photo', 'Annuler']);
	});

	it('also offers to remove the current photo', () => {
		signInBob({ avatarUrl: 'https://cdn.test/me.jpg' });

		const buttons = openMenu();
		expect(buttons.map((b) => b.text)).toStrictEqual([
			'Galerie',
			'Appareil photo',
			'Retirer la photo',
			'Annuler',
		]);

		buttons.find((b) => b.text === 'Retirer la photo')?.onPress?.();
		expect(remove).toHaveBeenCalledTimes(1);
	});

	it('starts the picker from the chosen source', () => {
		const buttons = openMenu();

		buttons.find((b) => b.text === 'Galerie')?.onPress?.();
		expect(pickAndUpload).toHaveBeenCalledWith('library');

		buttons.find((b) => b.text === 'Appareil photo')?.onPress?.();
		expect(pickAndUpload).toHaveBeenCalledWith('camera');
	});

	it('shows a spinner over the avatar while uploading', () => {
		provideAvatarPicker(true);
		render(<EditProfileContainer />);
		expect(screen.getByTestId('avatar-uploading')).toBeTruthy();
	});
});
