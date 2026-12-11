import { readPositionMs } from '@/domains/playback/shared/features/player/lib/positionReader';
import { playerStore } from '@/domains/playback/shared/features/player/stores/playerStore';

export function getPlayerState() {
	const { currentTrack, queueItemId, loadCounter } = playerStore.getState();
	return { currentTrack, queueItemId, loadCounter, positionMs: readPositionMs() ?? 0 };
}
