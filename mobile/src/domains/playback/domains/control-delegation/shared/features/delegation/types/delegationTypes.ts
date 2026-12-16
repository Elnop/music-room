import type { ListeningStatus } from '@/domains/playback/shared/features/player/types/listeningTypes';
import type {
	ControllableDevicesResponse,
	DevicePickerResponse,
	GrantDeviceLicenseResponse,
	MyDevicesResponse,
	RenameDeviceResponse,
	RevokeDeviceLicenseResponse,
	UserDevice,
	UserDeviceWithLicenses,
} from '@/domains/playback/domains/control-delegation/shared/features/delegation/types/deviceTypes';

export type {
	ControllableDevicesResponse,
	DevicePickerResponse,
	GrantDeviceLicenseResponse,
	MyDevicesResponse,
	RenameDeviceResponse,
	RevokeDeviceLicenseResponse,
	UserDevice,
	UserDeviceWithLicenses,
};

export type MusicControlPermissionsResponse = {
	allowedUserIds: string[];
};

export type CanControlResponse = {
	canControl: boolean;
	targetUserId: string;
};

export type FriendDeviceStatus = ListeningStatus & {
	controllable: boolean;
};
