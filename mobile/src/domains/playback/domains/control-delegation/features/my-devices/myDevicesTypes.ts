import type { UserDeviceWithLicenses } from '@/domains/playback/domains/control-delegation/shared/features/delegation/types/delegationTypes';
import type { UserSummary } from '@/shared/features/user-summary/userSummaryTypes';

export type MyDevicesData = {
	devices: UserDeviceWithLicenses[];
	friends: UserSummary[];
	allDevicesFriendIds: Set<string>;
	currentDeviceId: string | null;
	licensed: Set<string>;
};

export type MyDevicesStatus = {
	isLoading: boolean;
	loadFailed: boolean;
	isRefreshing: boolean;
};

export type MyDevicesState = MyDevicesStatus & { data: MyDevicesData };

export type PairUpdate = (pairs: Set<string>) => Set<string>;

export type DeviceAccess = {
	friends: UserSummary[];
	allDevicesFriendIds: Set<string>;
	licensed: Set<string>;
	pending: Set<string>;
};

export type FriendLicense = {
	friend: UserSummary;
	key: string;
	value: boolean;
	disabled: boolean;
	isPending: boolean;
	allDevices: boolean;
};

export type DeviceActions = {
	onRefresh: () => void;
	onToggle: (device: UserDeviceWithLicenses, friend: UserSummary, grant: boolean) => void;
	onOpenRename: (device: UserDeviceWithLicenses) => void;
	onNavigateFriends: () => void;
};

export type RenameState = {
	device: UserDeviceWithLicenses | null;
	saving: boolean;
};

export type RenameForm = {
	name: string;
	error?: string | undefined;
	onChangeName: (name: string) => void;
	onSave: () => void;
	onReset: () => void;
};
