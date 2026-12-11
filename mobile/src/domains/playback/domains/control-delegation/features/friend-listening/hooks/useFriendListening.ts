import { useMemo } from 'react';
import { useControllableDevices } from '@/domains/playback/domains/control-delegation/features/friend-listening/hooks/useControllableDevices';
import { useListeningStatuses } from '@/domains/playback/domains/control-delegation/features/friend-listening/hooks/useListeningStatuses';
import { useRemoteActions } from '@/domains/playback/domains/control-delegation/features/friend-listening/hooks/useRemoteActions';
import { friendDevices } from '@/domains/playback/domains/control-delegation/features/friend-listening/lib/friendDevices';
import type { FriendListeningResult } from '@/domains/playback/domains/control-delegation/shared/features/delegation/types/delegationTypes';

export function useFriendListening(targetUserId: string | null): FriendListeningResult {
	const control = useControllableDevices(targetUserId);
	const listening = useListeningStatuses(targetUserId, control.canControl);
	const { remotePlay, remotePause } = useRemoteActions(targetUserId, control.isControllable);

	const devices = useMemo(
		() => friendDevices(listening.statuses, control.canControl, control.isControllable),
		[listening.statuses, control.canControl, control.isControllable],
	);

	return {
		devices,
		canControl: control.canControl,
		isLoading: listening.isLoading,
		error: listening.error,
		controlError: control.controlError,
		remotePlay,
		remotePause,
	};
}
