import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/hooks/useLastTrackPersistence';

export const useLastTrackPersistence = jest.fn<typeof Real.useLastTrackPersistence>();
