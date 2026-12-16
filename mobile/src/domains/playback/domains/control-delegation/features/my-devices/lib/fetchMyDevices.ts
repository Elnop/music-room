import { getSession } from '@/shared/features/backend/lib/authSession';
import { deviceService } from '@/shared/features/backend/deviceService';
import { musicControlApi } from '@/domains/playback/domains/control-delegation/shared/features/delegation/musicControlApi';
import { licensedPairs } from '@/domains/playback/domains/control-delegation/features/my-devices/lib/devicePermissions';
import { LOAD_ERROR } from '@/domains/playback/domains/control-delegation/features/my-devices/myDevicesConfig';
import type { MyDevicesData } from '@/domains/playback/domains/control-delegation/features/my-devices/myDevicesTypes';

export async function fetchMyDevices(): Promise<MyDevicesData> {
	if (!getSession().accessToken) throw new Error(LOAD_ERROR);
	const [myDevices, myFriends, allowedIds, deviceInfo] = await Promise.all([
		musicControlApi.getMyDevices(),
		musicControlApi.getFriends(),
		musicControlApi.getMyPermissions(),
		deviceService.getDeviceInfo().catch(() => null),
	]);
	return {
		devices: myDevices,
		friends: myFriends,
		allDevicesFriendIds: new Set(allowedIds),
		currentDeviceId: deviceInfo?.deviceId ?? null,
		licensed: licensedPairs(myDevices),
	};
}
