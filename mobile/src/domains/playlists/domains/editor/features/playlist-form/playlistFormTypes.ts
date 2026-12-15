import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { CappedField } from '@/shared/features/theme/types/cappedFieldTypes';
import type { PlaylistInput } from '@/domains/playlists/domains/editor/shared/features/playlist-mutations/types/playlistFormTypes';
import type { Playlist } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

export type PlaylistFormNavigation = NativeStackNavigationProp<AppRoutes, 'CreatePlaylist'>;

export type PlaylistSettings = {
	isPrivate: boolean;
	setIsPrivate: (value: boolean) => void;
	isEditRestricted: boolean;
	setIsEditRestricted: (value: boolean) => void;
};

export type PlaylistForm = PlaylistSettings & {
	isEditing: boolean;
	name: CappedField;
	description: CappedField;
	submit: () => void;
	isSubmitting: boolean;
};

export type PlaylistEdit = {
	id: string;
	navigation: PlaylistFormNavigation;
	save: (variables: { id: string; changes: Partial<PlaylistInput> }) => Promise<Playlist>;
};

export type PlaylistCreation = {
	navigation: PlaylistFormNavigation;
	create: (input: PlaylistInput) => Promise<Playlist>;
	settings: Pick<PlaylistSettings, 'isPrivate' | 'isEditRestricted'>;
};

export type PlaylistFormParams = { playlistId?: string } | undefined;
