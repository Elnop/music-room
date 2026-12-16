import type { Ref } from 'react';
import type { ViewInstance } from 'react-native';
import type { CoverActions } from '@/domains/playlists/domains/editor/shared/features/playlist-mutations/types/coverActionsTypes';
import type {
	OwnerActions,
	PlaylistDetailScreen,
} from '@/domains/playlists/domains/editor/features/detail/types/detailScreenTypes';
import type { PlaylistTracks } from '@/domains/playlists/domains/editor/features/detail/types/playlistTracksTypes';
import type { PlayPlaylist } from '@/domains/playlists/domains/editor/features/detail/types/playPlaylistTypes';

export type GradientColors = readonly [string, string, ...string[]];

export type CoverGradient = {
	colors: GradientColors;
	titleColor: string;
};

export type DetailPage = {
	screen: PlaylistDetailScreen;
	tracks: PlaylistTracks;
	owner: OwnerActions;
	play: PlayPlaylist;
	gradient: CoverGradient;
	cover: CoverActions;
};

export type HeaderSheetButton = {
	visible: boolean;
	buttonRef: Ref<ViewInstance>;
	onPress: () => void;
};
