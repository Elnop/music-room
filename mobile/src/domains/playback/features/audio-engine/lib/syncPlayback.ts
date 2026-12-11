import { isLocalTarget } from '@/domains/playback/features/audio-engine/lib/isLocalTarget';
import { isStreamStale } from '@/domains/playback/features/audio-engine/lib/streamPrefetch';
import { playerStore } from '@/domains/playback/shared/features/player/stores/playerStore';
import type { AudioPlayer } from '@/domains/playback/shared/features/player/types/playerTypes';
import type { PlaybackState } from '@/shared/features/playback/types/playbackTypes';

export function syncPlayback(player: AudioPlayer, playbackState: PlaybackState): void {
	if (!player || !player.isLoaded) return;
	if (playbackState === 'playing' && !player.playing) {
		const { streamExpiresAt, renewStream } = playerStore.getState();
		if (isStreamStale(streamExpiresAt) && isLocalTarget()) {
			renewStream(player.currentTime * 1000, true);
			return;
		}
		player.play();
	} else if (playbackState === 'paused' && player.playing) {
		player.pause();
	}
}
