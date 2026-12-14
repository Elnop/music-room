import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/shared/features/player/hooks/useNowPlaying';

export const useNowPlaying = jest.fn<typeof Real.useNowPlaying>();
