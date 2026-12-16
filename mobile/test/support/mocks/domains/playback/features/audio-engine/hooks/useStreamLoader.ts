import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/hooks/useStreamLoader';

export const useStreamLoader = jest.fn<typeof Real.useStreamLoader>();
