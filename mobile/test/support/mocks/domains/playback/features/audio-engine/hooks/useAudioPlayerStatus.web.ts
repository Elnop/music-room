import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/hooks/useAudioPlayerStatus.web';

export const useAudioPlayerStatus = jest.fn<typeof Real.useAudioPlayerStatus>();
