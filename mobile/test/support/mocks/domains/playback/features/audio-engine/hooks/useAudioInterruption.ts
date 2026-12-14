import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/hooks/useAudioInterruption';

export const useAudioInterruption = jest.fn<typeof Real.useAudioInterruption>();
