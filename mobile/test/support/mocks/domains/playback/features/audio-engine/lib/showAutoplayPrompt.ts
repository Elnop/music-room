import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/lib/showAutoplayPrompt';

export const showAutoplayPrompt = jest.fn<typeof Real.showAutoplayPrompt>();
