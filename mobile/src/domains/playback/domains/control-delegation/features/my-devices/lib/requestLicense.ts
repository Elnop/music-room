import { musicControlApi } from '@/domains/playback/domains/control-delegation/shared/features/delegation/musicControlApi';
import { showSuccess } from '@/shared/features/theme/lib/toast';
import { friendName } from '@/domains/playback/domains/control-delegation/features/my-devices/lib/devicePermissions';
import type {
	FriendUserSummary,
	UserDeviceWithLicenses,
} from '@/domains/playback/domains/control-delegation/shared/features/delegation/types/delegationTypes';

export async function requestLicense(
	device: UserDeviceWithLicenses,
	friend: FriendUserSummary,
	grant: boolean,
): Promise<void> {
	if (grant) {
		await musicControlApi.grantDeviceLicense(device.deviceId, friend.id);
		showSuccess(`${friendName(friend)} peut contrôler ${device.deviceName}`);
	} else {
		await musicControlApi.revokeDeviceLicense(device.deviceId, friend.id);
		showSuccess(`${friendName(friend)} ne contrôle plus ${device.deviceName}`);
	}
}
