import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/hooks/useLastTrackSaves';

export const useLastTrackSaves = jest.fn<typeof Real.useLastTrackSaves>();
