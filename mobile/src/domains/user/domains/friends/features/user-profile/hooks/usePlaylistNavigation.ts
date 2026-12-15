import { useCallback } from 'react';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

export function usePlaylistNavigation(
	navigation: NativeStackNavigationProp<AppRoutes, 'UserProfile'> | undefined,
	onNavigateToPlaylist: ((playlistId: string) => void) | undefined,
) {
	return useCallback(
		(playlistId: string) => {
			if (onNavigateToPlaylist) {
				onNavigateToPlaylist(playlistId);
			} else if (navigation) {
				navigation.navigate('PlaylistDetail', { id: playlistId });
			}
		},
		[navigation, onNavigateToPlaylist],
	);
}
