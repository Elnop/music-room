import { jest } from '@jest/globals';
import type * as Real from '@/domains/playlists/domains/editor/shared/features/playlist-mutations/hooks/usePlaylistMutations';

export const useCreatePlaylist = jest.fn<typeof Real.useCreatePlaylist>();
export const useUpdatePlaylist = jest.fn<typeof Real.useUpdatePlaylist>();
export const useDeletePlaylist = jest.fn<typeof Real.useDeletePlaylist>();
