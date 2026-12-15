import type { Dispatch, RefObject, SetStateAction } from 'react';
import { musicControlApi } from '@/domains/playback/domains/control-delegation/shared/features/delegation/musicControlApi';
import { logger } from '@/shared/features/logging/logger';
import type { ControllableIds } from '@/domains/playback/domains/control-delegation/features/friend-listening/friendListeningTypes';

export function fetchControllable(
	targetUserId: string,
	generation: RefObject<number>,
	setControllable: Dispatch<SetStateAction<ControllableIds | null>>,
): void {
	generation.current += 1;
	const request = generation.current;
	musicControlApi
		.getControllableDevices(targetUserId)
		.then((res) => {
			if (generation.current !== request) return;
			const ids = res.devices.map((d) => d.deviceId);
			setControllable({ userId: targetUserId, allDevices: res.allDevices, ids });
		})
		.catch((err) => {
			logger.error('[MusicControl] Load controllable devices failed:', err);
			if (generation.current !== request) return;
			setControllable({ userId: targetUserId, allDevices: false, ids: [] });
		});
}
