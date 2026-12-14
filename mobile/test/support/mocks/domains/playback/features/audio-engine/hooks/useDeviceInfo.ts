import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/hooks/useDeviceInfo';

export const useDeviceInfo = jest.fn<typeof Real.useDeviceInfo>();
