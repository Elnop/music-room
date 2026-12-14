import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/hooks/useAutoplayState';

export const useAutoplayState = jest.fn<typeof Real.useAutoplayState>();
