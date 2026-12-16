import { watchPlayerState } from '@/domains/playback/shared/features/player/lib/watchPlayerState';
import { persistLastTrack } from '@/domains/playback/features/audio-engine/lib/persistLastTrack';
import { LAST_TRACK_PLAY_SAVE_DELAY_MS } from '@/domains/playback/features/audio-engine/lastTrackConfig';
import type { PlayerState } from '@/domains/playback/shared/features/player/types/playerStateTypes';

function saved(state: PlayerState) {
	return [
		state.currentTrack,
		state.playbackState,
		state.needsStreamLoad ? state.startPositionMs : null,
	];
}

export function watchLastTrackSaves(userId: string): () => void {
	let timer: ReturnType<typeof setTimeout> | null = null;
	const stop = watchPlayerState(saved, (state) => {
		if (timer) clearTimeout(timer);
		if (state.playbackState === 'ready') return;
		if (state.playbackState === 'playing') {
			timer = setTimeout(() => persistLastTrack(userId), LAST_TRACK_PLAY_SAVE_DELAY_MS);
			return;
		}
		persistLastTrack(userId);
	});
	return () => {
		if (timer) clearTimeout(timer);
		stop();
	};
}
