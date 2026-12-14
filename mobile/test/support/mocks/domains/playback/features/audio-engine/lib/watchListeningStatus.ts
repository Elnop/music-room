import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/lib/watchListeningStatus';

export const watchListeningStatus = jest.fn<typeof Real.watchListeningStatus>();
