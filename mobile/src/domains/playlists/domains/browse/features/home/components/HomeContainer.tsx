import React from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Playlist } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import { useHomeScreen } from '@/domains/playlists/domains/browse/features/home/hooks/useHomeScreen';
import { HomeView } from '@/domains/playlists/domains/browse/features/home/components/presenters/HomeView';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

type HomeOrchestratorProps = NativeStackScreenProps<AppRoutes, 'Home'> & {
	nearbyEvents?: React.ReactNode;
	similarProfiles?: React.ReactNode;
	onPlaylistActions: (playlist: Playlist) => (() => void) | undefined;
};

export function HomeContainer({
	navigation,
	nearbyEvents,
	similarProfiles,
	onPlaylistActions,
}: HomeOrchestratorProps) {
	const screen = useHomeScreen(navigation);
	return (
		<>
			<HomeView
				screen={screen}
				nearbyEvents={nearbyEvents}
				similarProfiles={similarProfiles}
				onPlaylistActions={onPlaylistActions}
			/>
		</>
	);
}
