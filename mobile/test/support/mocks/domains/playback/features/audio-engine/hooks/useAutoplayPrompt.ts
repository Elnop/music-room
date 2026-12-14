import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/hooks/useAutoplayPrompt';

export const useAutoplayPrompt = jest.fn<typeof Real.useAutoplayPrompt>();
