import { useActiveQueue } from '@/domains/playback/shared/features/player/hooks/useActiveQueue';
import { usePlayerState } from '@/domains/playback/shared/features/player/hooks/usePlayerState';
import { nextItem } from '@/domains/playback/shared/features/player/lib/queueNavigation';
import { trackToSoundCloud } from '@/domains/playback/shared/features/player/lib/trackToSoundCloud';
import type { NextQueueItem } from '@/domains/playback/features/audio-engine/types/playbackEngineTypes';

export function useNextQueueItem(): NextQueueItem {
	const queue = useActiveQueue();
	const playingItemId = usePlayerState((state) => state.queueItemId);
	const next = nextItem(queue);
	const permalink = next ? trackToSoundCloud(next).permalink_url : null;

	return {
		currentId: queue.currentItemId,
		playingItemId,
		id: next?.id ?? null,
		permalink,
		key: next && permalink !== null ? `${next.id} ${permalink}` : null,
		stepping: playingItemId !== null && playingItemId !== queue.currentItemId,
	};
}
