import { useActiveQueue } from '@/domains/playback/shared/features/player/hooks/useActiveQueue';
import { usePlayerState } from '@/domains/playback/shared/features/player/hooks/usePlayerState';
import {
	selectHasNext,
	selectHasPrevious,
} from '@/domains/playback/shared/features/player/lib/queueNavigation';
import type { NowPlaying } from '@/domains/playback/shared/features/player/types/playerTypes';

type QueueSteps = Pick<NowPlaying, 'hasNext' | 'hasPrevious'>;

export function useQueueSteps(): QueueSteps {
	const queueItemId = usePlayerState((state) => state.queueItemId);
	const queue = useActiveQueue();
	return {
		hasPrevious: selectHasPrevious(queue) && queueItemId !== null,
		hasNext: selectHasNext(queue),
	};
}
