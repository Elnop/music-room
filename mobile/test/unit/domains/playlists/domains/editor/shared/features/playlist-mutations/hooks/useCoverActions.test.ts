import { Alert } from 'react-native';
import { act, renderHook } from '@testing-library/react-native';
import { useQueryClient } from '@tanstack/react-query';
import { useCoverActions } from '@/domains/playlists/domains/editor/shared/features/playlist-mutations/hooks/useCoverActions';
import { ApiError } from '@/shared/features/backend/lib/ApiError';
import { showError, showSuccess } from '@test-support/mocks/shared/features/theme/lib/toast';
import * as playlistCoverApi from '@test-support/mocks/domains/playlists/domains/editor/shared/features/playlist-mutations/lib/playlistCoverApi';
import { patchPlaylist } from '@test-support/mocks/domains/playlists/domains/editor/shared/features/playlist-mutations/lib/playlistCacheEdits';
import { pickImage } from '@test-support/mocks/shared/features/image-picker/pickImage';
import { prepareSquareImage } from '@test-support/mocks/shared/features/square-image/prepareSquareImage';
import type { CoverNavigation } from '@/domains/playlists/domains/editor/shared/features/playlist-mutations/types/coverActionsTypes';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@/shared/features/backend/deviceService', () =>
	require('@test-support/mocks/shared/features/backend/deviceService'),
);
jest.mock('@tanstack/react-query', () => ({ useQueryClient: jest.fn(() => ({})) }));
jest.mock('@/shared/features/image-picker/pickImage', () =>
	require('@test-support/mocks/shared/features/image-picker/pickImage'),
);
jest.mock('@/shared/features/square-image/prepareSquareImage', () =>
	require('@test-support/mocks/shared/features/square-image/prepareSquareImage'),
);
jest.mock(
	'@/domains/playlists/domains/editor/shared/features/playlist-mutations/lib/playlistCoverApi',
	() =>
		require('@test-support/mocks/domains/playlists/domains/editor/shared/features/playlist-mutations/lib/playlistCoverApi'),
);
jest.mock(
	'@/domains/playlists/domains/editor/shared/features/playlist-mutations/lib/playlistCacheEdits',
	() =>
		require('@test-support/mocks/domains/playlists/domains/editor/shared/features/playlist-mutations/lib/playlistCacheEdits'),
);
jest.mock('@/shared/features/theme/lib/toast', () =>
	require('@test-support/mocks/shared/features/theme/lib/toast'),
);

const mockPlan = { isPremium: true, refetch: jest.fn() };

const ID = 'p1';
const PICKED = { uri: 'file:///picked.jpg', width: 800, height: 800 };
const COVER = 'https://x/storage/v1/object/public/playlist-covers/p1/c.jpg';
const parentNavigate = jest.fn();
const navigation = {
	getParent: () => ({ navigate: parentNavigate }),
} as unknown as CoverNavigation;

function setup() {
	return renderHook(() => useCoverActions(navigation, ID, mockPlan)).result;
}

function alertButtons() {
	return (jest.mocked(Alert.alert).mock.calls.at(-1)?.[2] ?? []) as {
		text: string;
		onPress?: () => void;
	}[];
}

beforeEach(() => {
	jest.clearAllMocks();
	jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
	mockPlan.isPremium = true;
	jest.mocked(pickImage).mockResolvedValue(PICKED);
	jest.mocked(prepareSquareImage).mockResolvedValue('file:///cover-512.jpg');
});

describe('useCoverActions', () => {
	it('uploads the picked image on Premium and patches the cached playlist', async () => {
		jest.mocked(playlistCoverApi.uploadCover).mockResolvedValueOnce({ coverUrl: COVER });
		const result = setup();

		await act(async () => result.current.change());

		expect(playlistCoverApi.uploadCover).toHaveBeenCalledWith(ID, 'file:///cover-512.jpg');
		expect(patchPlaylist).toHaveBeenCalledWith(useQueryClient(), ID, { coverUrl: COVER });
		expect(showSuccess).toHaveBeenCalledWith('Cover mise à jour');
	});

	it('shows the Premium lock on the free plan, sends nothing and links to Settings', async () => {
		mockPlan.isPremium = false;
		const result = setup();

		await act(async () => result.current.change());

		expect(pickImage).not.toHaveBeenCalled();
		expect(playlistCoverApi.uploadCover).not.toHaveBeenCalled();
		expect(Alert.alert).toHaveBeenCalledWith(
			'Réservé au Premium',
			expect.any(String),
			expect.any(Array),
		);
		alertButtons()
			.find((button) => button.text === 'Paramètres')
			?.onPress?.();
		expect(parentNavigate).toHaveBeenCalledWith('ProfileTab', {
			screen: 'Settings',
			initial: false,
		});
	});

	it('refreshes the plan and shows the lock on PREMIUM_REQUIRED (downgraded elsewhere)', async () => {
		jest
			.mocked(playlistCoverApi.uploadCover)
			.mockRejectedValueOnce(new ApiError('Premium', 'PREMIUM_REQUIRED', undefined, 403));
		const result = setup();

		await act(async () => result.current.change());

		expect(mockPlan.refetch).toHaveBeenCalledWith();
		expect(Alert.alert).toHaveBeenCalledWith(
			'Réservé au Premium',
			expect.any(String),
			expect.any(Array),
		);
		expect(patchPlaylist).not.toHaveBeenCalled();
	});

	it('removes the cover, back to the first track artwork', async () => {
		jest.mocked(playlistCoverApi.removeCover).mockResolvedValueOnce({ coverUrl: null });
		const result = setup();

		await act(async () => result.current.remove());

		expect(patchPlaylist).toHaveBeenCalledWith(useQueryClient(), ID, { coverUrl: undefined });
		expect(showSuccess).toHaveBeenCalledWith('Cover retirée');
	});

	it('shows an error when the upload fails', async () => {
		jest.mocked(playlistCoverApi.uploadCover).mockRejectedValueOnce(new Error('offline'));
		const result = setup();

		await act(async () => result.current.change());

		expect(showError).toHaveBeenCalledWith('Impossible de changer la cover');
	});

	it('does nothing when the picker is cancelled', async () => {
		jest.mocked(pickImage).mockResolvedValueOnce(null);
		const result = setup();

		await act(async () => result.current.change());

		expect(playlistCoverApi.uploadCover).not.toHaveBeenCalled();
	});
});
