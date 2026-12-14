import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/hooks/useQueueAutoAdvance';

export const useQueueAutoAdvance = jest.fn<typeof Real.useQueueAutoAdvance>();
