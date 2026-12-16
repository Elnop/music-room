import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/hooks/useAudioPlayer';

export const useAudioPlayer = jest.fn<typeof Real.useAudioPlayer>();
