import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/lib/syncPlayback';

export const syncPlayback = jest.fn<typeof Real.syncPlayback>();
