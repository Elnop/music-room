import { Alert } from 'react-native';
import { act, renderHook } from '@testing-library/react-native';
import { showSuccess } from '@test-support/mocks/shared/features/theme/lib/toast';
import { queryKeys } from '@/shared/features/query-keys/queryKeys';
import type { Playlist } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import { usePlaylistCardMenu } from '@/domains/playlists/domains/editor/features/card-menu/hooks/usePlaylistCardMenu';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@/shared/features/backend/deviceService', () => ({ getAppVersion: () => '1.0.0' }));

const mockInvalidate = jest.fn();
jest.mock('@tanstack/react-query', () => ({
	useQueryClient: () => ({ invalidateQueries: mockInvalidate }),
}));
jest.mock('@/shared/features/backend/hooks/useSession', () => ({
	useSession: (select: (session: object) => unknown) => select({ user: { id: 'me' } }),
}));
jest.mock(
	'@/domains/playlists/domains/editor/shared/features/playlist-mutations/hooks/useCoverActions',
	() => ({
		useCoverActions: () => ({ isPremium: false, change: jest.fn(), remove: jest.fn() }),
	}),
);
const mockDelete = jest.fn();
jest.mock(
	'@/domains/playlists/domains/editor/shared/features/playlist-mutations/hooks/usePlaylistMutations',
	() => ({
		useDeletePlaylist: () => ({ mutateAsync: mockDelete }),
	}),
);
jest.mock(
	'@/domains/playlists/domains/editor/shared/features/playlist-mutations/lib/playlistCacheEdits',
	() => ({
		forgetPlaylist: jest.fn(),
	}),
);
jest.mock('@/shared/features/theme/lib/toast', () =>
	require('@test-support/mocks/shared/features/theme/lib/toast'),
);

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
