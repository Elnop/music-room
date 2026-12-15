import type { DeviceCommand } from '@/domains/playback/shared/features/player/types/queueTypes';

export type RemoteDevice = {
	ownerId: string;
	deviceId: string;
};

export type ControlCommand = DeviceCommand | { action: 'play'; fromUserId: string };

export type ControlRevokedPayload = {
	ownerId: string;
};
