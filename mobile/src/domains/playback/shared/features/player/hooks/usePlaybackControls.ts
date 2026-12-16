import { usePlayer } from '@/domains/playback/shared/features/player/hooks/usePlayer';
import { useNowPlaying } from '@/domains/playback/shared/features/player/hooks/useNowPlaying';
import { seekControls } from '@/domains/playback/shared/features/player/lib/seekControls';
import type { PlaybackControls } from '@/domains/playback/shared/features/player/types/playerTypes';
import { transportControls } from '@/domains/playback/shared/features/player/lib/transportControls';

export function usePlaybackControls(): PlaybackControls {
	const { player, seekTo } = usePlayer();
	const nowPlaying = useNowPlaying();
	const currentTime = nowPlaying.positionMs / 1000;
	const duration = nowPlaying.durationMs !== null ? nowPlaying.durationMs / 1000 : null;

	return {
		nowPlaying,
		currentTime,
		duration,
		playDisabled: nowPlaying.isLoading || !nowPlaying.track,
		...transportControls(nowPlaying, currentTime),
		...seekControls({ player, seekTo, nowPlaying, currentTime, duration }),
	};
}
