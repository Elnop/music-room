import { useLayoutEffect } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Playlist } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import { useLibraryScreen } from '@/domains/playlists/domains/browse/features/library/useLibraryScreen';
import { LibraryView } from '@/domains/playlists/domains/browse/features/library/components/presenters/LibraryView';
import { HeaderIconButton } from '@/domains/playlists/shared/features/header-button/HeaderIconButton';
import PlusSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/plus-solid.svg';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

type LibraryOrchestratorProps = NativeStackScreenProps<AppRoutes, 'Playlists'> & {
	onPlaylistActions: (playlist: Playlist) => (() => void) | undefined;
};

function createPlaylistHeader(onCreate: () => void) {
	return function headerRight() {
		return (
			<HeaderIconButton
				icon={PlusSolid}
				size={28}
				onPress={onCreate}
				accessibilityLabel="Créer une playlist"
			/>
		);
	};
}

export function LibraryContainer({ navigation, onPlaylistActions }: LibraryOrchestratorProps) {
	const screen = useLibraryScreen(navigation);
	const { createPlaylist } = screen;

	useLayoutEffect(() => {
		navigation.setOptions({ headerRight: createPlaylistHeader(createPlaylist) });
	}, [navigation, createPlaylist]);

	return <LibraryView screen={screen} onPlaylistActions={onPlaylistActions} />;
}
