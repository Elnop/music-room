import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/domains/control-delegation/shared/features/delegation/musicControlApi';

export const musicControlApi = {
	getMyPermissions: jest.fn<typeof Real.musicControlApi.getMyPermissions>(),
	canControl: jest.fn<typeof Real.musicControlApi.canControl>(),
	getMyDevices: jest.fn<typeof Real.musicControlApi.getMyDevices>(),
	renameDevice: jest.fn<typeof Real.musicControlApi.renameDevice>(),
	getControllableDevices: jest.fn<typeof Real.musicControlApi.getControllableDevices>(),
	getFriends: jest.fn<typeof Real.musicControlApi.getFriends>(),
	getDevicePicker: jest.fn<typeof Real.musicControlApi.getDevicePicker>(),
	grantDeviceLicense: jest.fn<typeof Real.musicControlApi.grantDeviceLicense>(),
	revokeDeviceLicense: jest.fn<typeof Real.musicControlApi.revokeDeviceLicense>(),
} satisfies typeof Real.musicControlApi;
