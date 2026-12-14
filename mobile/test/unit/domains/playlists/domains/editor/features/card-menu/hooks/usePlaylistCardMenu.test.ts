import { Alert } from 'react-native';
import { act, renderHook } from '@testing-library/react-native';
import { showSuccess } from '@test-support/mocks/shared/features/theme/lib/toast';
import { useSession } from '@test-support/mocks/shared/features/backend/hooks/useSession';
import { useCoverActions } from '@test-support/mocks/domains/playlists/domains/editor/shared/features/playlist-mutations/hooks/useCoverActions';
import { useDeletePlaylist } from '@test-support/mocks/domains/playlists/domains/editor/shared/features/playlist-mutations/hooks/usePlaylistMutations';
import type { SessionView } from '@/shared/features/backend/types/sessionTypes';
import { queryKeys } from '@/shared/features/query-keys/queryKeys';
import type { Playlist } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import { usePlaylistCardMenu } from '@/domains/playlists/domains/editor/features/card-menu/hooks/usePlaylistCardMenu';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@/shared/features/backend/deviceService', () =>
	require('@test-support/mocks/shared/features/backend/deviceService'),
);

const mockInvalidate = jest.fn();
jest.mock('@tanstack/react-query', () => ({
	useQueryClient: () => ({ invalidateQueries: mockInvalidate }),
}));
jest.mock('@/shared/features/backend/hooks/useSession', () =>
	require('@test-support/mocks/shared/features/backend/hooks/useSession'),
);
jest.mock(
	'@/domains/playlists/domains/editor/shared/features/playlist-mutations/hooks/useCoverActions',
	() =>
		require('@test-support/mocks/domains/playlists/domains/editor/shared/features/playlist-mutations/hooks/useCoverActions'),
);
jest.mock(
	'@/domains/playlists/domains/editor/shared/features/playlist-mutations/hooks/usePlaylistMutations',
	() =>
		require('@test-support/mocks/domains/playlists/domains/editor/shared/features/playlist-mutations/hooks/usePlaylistMutations'),
);
jest.mock(
	'@/domains/playlists/domains/editor/shared/features/playlist-mutations/lib/playlistCacheEdits',
	() =>
		require('@test-support/mocks/domains/playlists/domains/editor/shared/features/playlist-mutations/lib/playlistCacheEdits'),
);
jest.mock('@/shared/features/theme/lib/toast', () =>
	require('@test-support/mocks/shared/features/theme/lib/toast'),
);

const mockDelete = jest.fn();

function playlist(id: string, ownerId: string) {
	return { id, ownerId, name: `Mix ${id}` } as Playlist;
}
const navigation = { navigate: jest.fn(), getParent: jest.fn() };

function setup() {
	return renderHook(() => usePlaylistCardMenu(navigation, { isPremium: true, refetch: jest.fn() }))
		.result;
}

beforeEach(() => {
	jest.clearAllMocks();
	jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
	mockDelete.mockResolvedValue(undefined);
	jest
		.mocked(useSession)
		.mockImplementation((select) => select({ user: { id: 'me' } } as SessionView));
	jest.mocked(useCoverActions).mockReturnValue({
		isPremium: false,
		isUploading: false,
		change: jest.fn(),
		remove: jest.fn(),
	});
	jest
		.mocked(useDeletePlaylist)
		.mockReturnValue({ mutateAsync: mockDelete } as unknown as ReturnType<
			typeof useDeletePlaylist
		>);
});

describe('usePlaylistCardMenu', () => {
	it('has no menu for a playlist of another user', () => {
		expect(setup().current.actionsFor(playlist('p2', 'friend'))).toBeUndefined();
	});

	it('opens the menu of an owned playlist and edits it', () => {
		const result = setup();
		act(() => result.current.actionsFor(playlist('p1', 'me'))?.());
		expect(result.current.visible).toBe(true);
		expect(result.current.sheet?.playlistName).toBe('Mix p1');

		result.current.sheet?.onEdit();
		expect(navigation.navigate).toHaveBeenCalledWith('CreatePlaylist', { playlistId: 'p1' });
		act(() => result.current.close());
		expect(result.current.visible).toBe(false);
	});

	it('deletes the playlist once confirmed', async () => {
		const result = setup();
		act(() => result.current.actionsFor(playlist('p1', 'me'))?.());
		result.current.sheet?.onDelete();

		const buttons = jest.mocked(Alert.alert).mock.calls[0][2] as {
			text: string;
			onPress?: () => void;
		}[];
		const confirm = buttons.find((button) => button.text === 'Supprimer');
		await act(async () => confirm?.onPress?.());
		expect(mockDelete).toHaveBeenCalledWith('p1');
		expect(showSuccess).toHaveBeenCalledWith('Playlist supprimée');
		expect(mockInvalidate).toHaveBeenCalledWith({ queryKey: queryKeys.playlists.public() });
	});
});
