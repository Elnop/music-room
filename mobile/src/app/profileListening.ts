import type { FriendListeningResult } from '@/domains/playback/domains/control-delegation/features/friend-listening/friendListeningTypes';
import type { ProfileListening } from '@/domains/user/domains/friends/features/user-profile/userProfileTypes';

export function profileListening(listening: FriendListeningResult): ProfileListening {
	return {
		canControlMusic: listening.canControl,
		devices: listening.devices.map(({ device, track, isPlaying, controllable }) => ({
			deviceId: device.deviceId,
			track,
			isPlaying,
			controllable,
		})),
		isLoading: listening.isLoading,
		controlError: listening.controlError,
		onRemotePlay: listening.remotePlay,
		onRemotePause: listening.remotePause,
	};
}
