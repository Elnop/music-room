import { useCallback } from 'react';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSession } from '@/shared/features/backend/hooks/useSession';
import { useBottomPadding } from '@/shared/features/theme/hooks/useBottomPadding';
import { usePlaylists } from '@/domains/playlists/shared/features/playlist/usePlaylistQueries';
import { useRefetchOnFocus } from '@/domains/playlists/shared/features/refetch-on-focus/useRefetchOnFocus';
import { useManualRefresh } from '@/domains/playlists/domains/browse/shared/features/manual-refresh/useManualRefresh';
import type { LibraryScreen } from '@/domains/playlists/domains/browse/features/library/libraryTypes';
import type { Playlist } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

type Navigation = NativeStackNavigationProp<AppRoutes, 'Playlists'>;

function splitByOwner(playlists: Playlist[], userId: string | undefined) {
	return {
		owned: playlists.filter((playlist) => playlist.ownerId === userId),
		shared: playlists.filter((playlist) => playlist.ownerId !== userId),
	};
}

export function useLibraryScreen(navigation: Navigation): LibraryScreen {
	const userId = useSession((session) => session.user?.id);
	const bottomPadding = useBottomPadding();
	const mine = usePlaylists();
	const refresher = useManualRefresh(mine.refetch, 'LibraryScreen');
	const createPlaylist = useCallback(() => navigation.navigate('CreatePlaylist'), [navigation]);

	useRefetchOnFocus(mine.refetch);

	return {
		isInitialLoading: mine.isLoading,
		...splitByOwner(mine.data ?? [], userId),
		isRefreshing: refresher.isRefreshing,
		refresh: refresher.refresh,
		openPlaylist: (id) => navigation.navigate('PlaylistDetail', { id }),
		createPlaylist,
		bottomPadding,
	};
}
