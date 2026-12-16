import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/hooks/useStreamWatchdog';

export const useStreamWatchdog = jest.fn<typeof Real.useStreamWatchdog>();
