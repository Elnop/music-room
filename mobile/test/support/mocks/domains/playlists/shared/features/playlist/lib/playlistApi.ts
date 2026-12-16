import { jest } from '@jest/globals';
import type * as Real from '@/domains/playlists/shared/features/playlist/lib/playlistApi';

export const fetchPlaylists = jest.fn<typeof Real.fetchPlaylists>();

export const fetchPublicPlaylists = jest.fn<typeof Real.fetchPublicPlaylists>();

export const fetchUserPublicPlaylists = jest.fn<typeof Real.fetchUserPublicPlaylists>();

export const fetchPlaylistById = jest.fn<typeof Real.fetchPlaylistById>();
