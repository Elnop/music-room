import type { Playlist } from '@/domains/playlists/shared/features/playlist/playlistTypes';

export type PlaylistEditFields = Pick<
	Playlist,
	'ownerId' | 'collaboratorIds' | 'viewerIds' | 'visibility' | 'editMode'
>;
