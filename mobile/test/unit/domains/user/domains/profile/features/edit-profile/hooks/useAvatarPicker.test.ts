import { act, renderHook } from '@testing-library/react-native';
import { useAvatarPicker } from '@/domains/user/domains/profile/features/edit-profile/hooks/useAvatarPicker';
import { ApiError } from '@/shared/features/backend/lib/ApiError';
import { prepareSquareImage } from '@test-support/mocks/shared/features/square-image/prepareSquareImage';
import { profileApi } from '@test-support/mocks/domains/user/domains/profile/shared/features/profile/lib/profileApi';
import { setAvatarUrl } from '@test-support/mocks/domains/user/domains/profile/shared/features/profile/lib/sessionActions';
import { signIn } from '@test-support/signIn';
import { showError, showSuccess } from '@test-support/mocks/shared/features/theme/lib/toast';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const mockPicker = {
	requestMediaLibraryPermissionsAsync: jest.fn(),
	requestCameraPermissionsAsync: jest.fn(),
	launchImageLibraryAsync: jest.fn(),
	launchCameraAsync: jest.fn(),
};
jest.mock('expo-image-picker', () => ({
	requestMediaLibraryPermissionsAsync: () => mockPicker.requestMediaLibraryPermissionsAsync(),
	requestCameraPermissionsAsync: () => mockPicker.requestCameraPermissionsAsync(),
	launchImageLibraryAsync: (options: unknown) => mockPicker.launchImageLibraryAsync(options),
	launchCameraAsync: (options: unknown) => mockPicker.launchCameraAsync(options),
}));

jest.mock('@/shared/features/square-image/prepareSquareImage', () =>
	require('@test-support/mocks/shared/features/square-image/prepareSquareImage'),
);

jest.mock('@/domains/user/domains/profile/shared/features/profile/lib/profileApi', () =>
	require('@test-support/mocks/domains/user/domains/profile/shared/features/profile/lib/profileApi'),
);

jest.mock('@/shared/features/backend/lib/authSession', () =>
	require('@test-support/mocks/shared/features/backend/lib/authSession'),
);
jest.mock('@/domains/user/domains/profile/shared/features/profile/lib/sessionActions', () =>
	require('@test-support/mocks/domains/user/domains/profile/shared/features/profile/lib/sessionActions'),
);

jest.mock('@/shared/features/theme/lib/toast', () =>
	require('@test-support/mocks/shared/features/theme/lib/toast'),
);

const ASSET = { uri: 'file:///picked.jpg', width: 900, height: 900 };
const NEW_URL = 'https://cdn.example.com/avatars/me/new.jpg';

beforeEach(() => {
	signIn('me');
	mockPicker.requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: true });
	mockPicker.requestCameraPermissionsAsync.mockResolvedValue({ granted: true });
	mockPicker.launchImageLibraryAsync.mockResolvedValue({ canceled: false, assets: [ASSET] });
	mockPicker.launchCameraAsync.mockResolvedValue({ canceled: false, assets: [ASSET] });
	jest.mocked(prepareSquareImage).mockResolvedValue('file:///cache/avatar-512.jpg');
	jest.mocked(profileApi.uploadAvatar).mockResolvedValue({ avatarUrl: NEW_URL });
	jest.mocked(profileApi.removeAvatar).mockResolvedValue({ avatarUrl: null });
	jest.mocked(setAvatarUrl).mockResolvedValue(undefined);
});

async function run(action: (hook: ReturnType<typeof useAvatarPicker>) => Promise<void>) {
	const { result } = renderHook(() => useAvatarPicker());
	await act(async () => {
		await action(result.current);
	});
	return result;
}

describe('useAvatarPicker', () => {
	it('picks a square photo, resizes it, uploads it and updates the store', async () => {
		const result = await run((hook) => hook.pickAndUpload('library'));

		expect(mockPicker.launchImageLibraryAsync).toHaveBeenCalledWith(
			expect.objectContaining({ allowsEditing: true, aspect: [1, 1], mediaTypes: ['images'] }),
		);
		expect(prepareSquareImage).toHaveBeenCalledWith(ASSET);
		expect(profileApi.uploadAvatar).toHaveBeenCalledWith('file:///cache/avatar-512.jpg');
		expect(setAvatarUrl).toHaveBeenCalledWith(NEW_URL);
		expect(showSuccess).toHaveBeenCalledWith('Photo de profil mise à jour');
		expect(result.current.isUploading).toBe(false);
	});

	it('uses the camera when asked', async () => {
		await run((hook) => hook.pickAndUpload('camera'));

		expect(mockPicker.requestCameraPermissionsAsync).toHaveBeenCalledWith();
		expect(mockPicker.launchCameraAsync).toHaveBeenCalledWith(
			expect.objectContaining({ mediaTypes: ['images'] }),
		);
		expect(mockPicker.launchImageLibraryAsync).not.toHaveBeenCalled();
		expect(profileApi.uploadAvatar).toHaveBeenCalledWith('file:///cache/avatar-512.jpg');
	});

	it('sends nothing when the picker is cancelled', async () => {
		mockPicker.launchImageLibraryAsync.mockResolvedValue({ canceled: true, assets: null });

		await run((hook) => hook.pickAndUpload('library'));

		expect(profileApi.uploadAvatar).not.toHaveBeenCalled();
		expect(showError).not.toHaveBeenCalled();
	});

	it('shows a French message and sends nothing when the permission is refused', async () => {
		mockPicker.requestCameraPermissionsAsync.mockResolvedValue({ granted: false });

		await run((hook) => hook.pickAndUpload('camera'));

		expect(mockPicker.launchCameraAsync).not.toHaveBeenCalled();
		expect(profileApi.uploadAvatar).not.toHaveBeenCalled();
		expect(showError).toHaveBeenCalledWith(expect.stringContaining('appareil photo'));
	});

	it.each([
		['INVALID_IMAGE', 400, "Ce fichier n'est pas une image JPEG, PNG ou WebP"],
		['FILE_TOO_LARGE', 413, 'La photo ne doit pas dépasser 2 Mo'],
		['RATE_LIMIT_EXCEEDED', 429, 'Trop de tentatives, réessayez dans un instant.'],
	])('shows a French toast on %s and keeps the old avatar', async (code, status, message) => {
		jest
			.mocked(profileApi.uploadAvatar)
			.mockRejectedValue(new ApiError('x', code, undefined, status));

		const result = await run((hook) => hook.pickAndUpload('library'));

		expect(showError).toHaveBeenCalledWith(message);
		expect(setAvatarUrl).not.toHaveBeenCalled();
		expect(result.current.isUploading).toBe(false);
	});

	it('removes the photo and clears it in the store', async () => {
		await run((hook) => hook.remove());

		expect(profileApi.removeAvatar).toHaveBeenCalledTimes(1);
		expect(setAvatarUrl).toHaveBeenCalledWith(null);
	});
});
