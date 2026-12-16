import { jest } from '@jest/globals';
import type * as Real from '@/shared/features/backend/lib/deviceStorage';

export const deviceStorage = {
	getDeviceId: jest.fn<typeof Real.deviceStorage.getDeviceId>(),
	setDeviceId: jest.fn<typeof Real.deviceStorage.setDeviceId>(),
	clearDeviceId: jest.fn<typeof Real.deviceStorage.clearDeviceId>(),
} satisfies typeof Real.deviceStorage;
