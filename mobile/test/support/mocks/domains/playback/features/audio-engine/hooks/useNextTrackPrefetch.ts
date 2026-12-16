import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/hooks/useNextTrackPrefetch';

export const useNextTrackPrefetch = jest.fn<typeof Real.useNextTrackPrefetch>();
