import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/hooks/useMusicControlEmitter';

export const useMusicControlEmitter = jest.fn<typeof Real.useMusicControlEmitter>();
