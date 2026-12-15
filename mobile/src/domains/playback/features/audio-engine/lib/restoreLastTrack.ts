import type { LastTrackEntry } from '@/domains/playback/shared/features/player/types/queueTypes';
import { isLocalTarget } from '@/domains/playback/features/audio-engine/lib/isLocalTarget';
import { queueTrackToSoundCloud } from '@/domains/playback/shared/features/player/lib/trackToSoundCloud';
import { playerStore } from '@/domains/playback/shared/features/player/stores/playerStore';

export function restoreLastTrack(entry: LastTrackEntry | null): void {
	const player = playerStore.getState();
	if (!entry || player.currentTrack || !isLocalTarget()) return;
	player.restoreTrack(queueTrackToSoundCloud(entry.track), entry.queueItemId, entry.positionMs);
}
