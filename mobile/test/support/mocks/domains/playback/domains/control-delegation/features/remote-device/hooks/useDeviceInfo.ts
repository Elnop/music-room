import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/domains/control-delegation/features/remote-device/hooks/useDeviceInfo';

export const useDeviceInfo = jest.fn<typeof Real.useDeviceInfo>();
