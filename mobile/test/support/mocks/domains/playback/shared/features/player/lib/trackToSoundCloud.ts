import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/shared/features/player/lib/trackToSoundCloud';

export const hashStringToNumber = jest.fn<typeof Real.hashStringToNumber>();

export const queueTrackToSoundCloud = jest.fn<typeof Real.queueTrackToSoundCloud>();

export const trackToSoundCloud = jest.fn<typeof Real.trackToSoundCloud>();
