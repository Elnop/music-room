import { useCallback } from 'react';
import { useControllableIds } from '@/domains/playback/domains/control-delegation/features/friend-listening/hooks/useControllableIds';
import { useControlErrors } from '@/domains/playback/domains/control-delegation/features/friend-listening/hooks/useControlErrors';
import { controllableView } from '@/domains/playback/domains/control-delegation/features/friend-listening/lib/controllableView';

export function useControllableDevices(targetUserId: string | null) {
	const { controllable, reload } = useControllableIds(targetUserId);
	const controlError = useControlErrors(targetUserId, reload);
	const view = controllableView(controllable, targetUserId);

	const isControllable = useCallback(
		(deviceId: string) => view.allDevices || view.ids.includes(deviceId),
		[view.allDevices, view.ids],
	);

	return { canControl: view.canControl, isControllable, controlError };
}
