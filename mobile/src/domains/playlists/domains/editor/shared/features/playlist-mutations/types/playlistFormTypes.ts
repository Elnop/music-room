import type { z } from 'zod';
import type { playlistFormSchema } from '@/domains/playlists/domains/editor/shared/features/playlist-mutations/playlistSchemas';

export type PlaylistFormInput = z.infer<typeof playlistFormSchema>;

export type PlaylistInput = PlaylistFormInput & {
	visibility?: 'public' | 'private';
	editMode?: 'open' | 'restricted';
};
