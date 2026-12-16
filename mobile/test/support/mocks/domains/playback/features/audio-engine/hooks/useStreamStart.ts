import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/hooks/useStreamStart';

export const useStreamStart = jest.fn<typeof Real.useStreamStart>();
