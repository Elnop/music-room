import { musicControlApi } from '@/domains/playback/domains/control-delegation/shared/features/delegation/musicControlApi';
import { showSuccess } from '@/shared/features/theme/lib/toast';
import { friendName } from '@/domains/playback/domains/control-delegation/features/my-devices/lib/devicePermissions';
import type { UserDeviceWithLicenses } from '@/domains/playback/domains/control-delegation/shared/features/delegation/types/delegationTypes';
import type { UserSummary } from '@/shared/features/user-summary/userSummaryTypes';

export async function requestLicense(
	device: UserDeviceWithLicenses,
	friend: UserSummary,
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
