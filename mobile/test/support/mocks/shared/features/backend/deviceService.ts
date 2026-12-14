import { jest } from '@jest/globals';
import type * as Real from '@/shared/features/backend/deviceService';

export const getAppVersion = jest.fn<typeof Real.getAppVersion>(() => '1.2.3');

export const getBuildLabel = jest.fn<typeof Real.getBuildLabel>();

export const deviceService = {
	getDeviceInfo: jest.fn<typeof Real.deviceService.getDeviceInfo>(),
	clearDeviceId: jest.fn<typeof Real.deviceService.clearDeviceId>(),
} satisfies typeof Real.deviceService;
