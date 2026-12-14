import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/hooks/usePlayerVolume';

export const usePlayerVolume = jest.fn<typeof Real.usePlayerVolume>();
