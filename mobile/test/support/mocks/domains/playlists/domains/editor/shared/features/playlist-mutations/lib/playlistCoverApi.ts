import { jest } from '@jest/globals';
import type * as Real from '@/domains/playlists/domains/editor/shared/features/playlist-mutations/lib/playlistCoverApi';

export const uploadCover = jest.fn<typeof Real.uploadCover>();
export const removeCover = jest.fn<typeof Real.removeCover>();
