import { jest } from '@jest/globals';
import type * as Real from '@/domains/playlists/domains/editor/shared/features/playlist-mutations/lib/playlistCacheEdits';

export const patchPlaylist = jest.fn<typeof Real.patchPlaylist>();
export const prependPlaylist = jest.fn<typeof Real.prependPlaylist>();
export const dropFromList = jest.fn<typeof Real.dropFromList>();
export const forgetPlaylist = jest.fn<typeof Real.forgetPlaylist>();
