import type { ReactNode } from 'react';
import { usePlayerState } from '@/domains/playback/shared/features/player/hooks/usePlayerState';
import { useActiveQueue } from '@/domains/playback/shared/features/player/hooks/useActiveQueue';
import { selectPlaysPlaylist } from '@/domains/playback/shared/features/player/lib/queueSelectors';
import { playbackActions } from '@/domains/playback/features/playlist-playback/playbackActions';
import type {
	PlaybackActions,
	PlaylistPlayback,
} from '@/shared/features/playback/types/playbackActionsTypes';

type PlaylistPlaybackContainerProps = {
	playlistId: string;
	children: (playback: PlaybackActions & PlaylistPlayback) => ReactNode;
};

export function PlaylistPlaybackContainer({
	playlistId,
	children,
}: PlaylistPlaybackContainerProps) {
	const queueItemId = usePlayerState((state) => state.queueItemId);
	const playbackState = usePlayerState((state) => state.playbackState);
	const uri = usePlayerState((state) => state.currentTrack?.permalink_url ?? null);
	const fromPlaylist = selectPlaysPlaylist(useActiveQueue(), queueItemId, playlistId);
	return (
		<>
			{children({
				...playbackActions,
				playingUri: fromPlaylist ? uri : null,
				state: fromPlaylist ? playbackState : null,
			})}
		</>
	);
}
