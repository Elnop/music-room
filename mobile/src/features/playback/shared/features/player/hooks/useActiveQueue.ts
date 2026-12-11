import { useActiveOwnerId } from '@/features/playback/shared/features/player/hooks/useActiveOwnerId';
import { useQueueState } from '@/features/playback/shared/features/player/hooks/useQueueState';
import { selectQueue } from '@/features/playback/shared/features/player/lib/queueSelectors';
import type { OwnerQueue } from '@/features/playback/shared/features/player/types/queueTypes';

export function useActiveQueue(): OwnerQueue {
	const ownerId = useActiveOwnerId();
	return useQueueState((state) => selectQueue(state, ownerId));
}
