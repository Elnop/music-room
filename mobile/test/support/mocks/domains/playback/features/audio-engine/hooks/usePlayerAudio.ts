import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/hooks/usePlayerAudio';

export const usePlayerAudio = jest.fn<typeof Real.usePlayerAudio>();
