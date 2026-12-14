import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/lib/configureAudioMode';

export const configureAudioMode = jest.fn<typeof Real.configureAudioMode>();
