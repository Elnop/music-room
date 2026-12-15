import { NowPlayingInline } from '@/domains/user/domains/friends/features/user-profile/components/presenters/NowPlayingInline';
import type { ProfileListening } from '@/domains/user/domains/friends/features/user-profile/userProfileTypes';

type UserProfileListeningProps = {
	listening: ProfileListening;
};

export function UserProfileListening({ listening }: UserProfileListeningProps) {
	return (
		<>
			{listening.devices.map(({ deviceId, track, isPlaying, controllable }) =>
				track ? (
					<NowPlayingInline
						key={deviceId}
						track={track}
						isPlaying={isPlaying}
						onPlay={() => listening.onRemotePlay(deviceId)}
						onPause={() => listening.onRemotePause(deviceId)}
						controllable={controllable}
					/>
				) : null,
			)}
		</>
	);
}
