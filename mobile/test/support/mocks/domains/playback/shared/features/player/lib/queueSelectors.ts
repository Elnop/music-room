import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/shared/features/player/lib/queueSelectors';

export const selectQueue = jest.fn<typeof Real.selectQueue>();

export const selectPlaysPlaylist = jest.fn<typeof Real.selectPlaysPlaylist>();
