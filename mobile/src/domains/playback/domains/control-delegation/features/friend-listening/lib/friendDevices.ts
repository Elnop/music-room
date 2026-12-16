import type { ListeningStatus } from '@/domains/playback/shared/features/player/types/listeningTypes';
import type { FriendDeviceStatus } from '@/domains/playback/domains/control-delegation/shared/features/delegation/types/delegationTypes';

export function friendDevices(
	statuses: ListeningStatus[],
	canControl: boolean,
	isControllable: (deviceId: string) => boolean,
): FriendDeviceStatus[] {
	if (!canControl) return [];
	return statuses.map((status) => ({
		...status,
		controllable: isControllable(status.device.deviceId),
	}));
}
