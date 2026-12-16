import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/domains/control-delegation/features/remote-device/hooks/useMusicControlEmitter';

export const useMusicControlEmitter = jest.fn<typeof Real.useMusicControlEmitter>();
