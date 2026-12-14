import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/hooks/useRemoteQueue';

export const useRemoteQueue = jest.fn<typeof Real.useRemoteQueue>();
