import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/hooks/useAudioPlaybackSync';

export const useAudioPlaybackSync = jest.fn<typeof Real.useAudioPlaybackSync>();
