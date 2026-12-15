import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { Playlist } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import type { PlaylistActionsMenu } from '@/domains/playlists/domains/editor/shared/features/action-sheet/actionSheetTypes';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

export type CardMenuNavigation = Pick<
	NativeStackNavigationProp<AppRoutes>,
	'navigate' | 'getParent'
>;

export type CardMenuSelection = {
	visible: boolean;
	playlist: Playlist | null;
	actionsFor: (playlist: Playlist) => (() => void) | undefined;
	close: () => void;
};

export type PlaylistCardMenu = Omit<CardMenuSelection, 'playlist'> & {
	sheet: PlaylistActionsMenu | null;
};
