import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/hooks/useLastTrackRestore';

export const useLastTrackRestore = jest.fn<typeof Real.useLastTrackRestore>();
