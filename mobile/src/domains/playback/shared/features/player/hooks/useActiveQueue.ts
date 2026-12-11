import { useActiveOwnerId } from '@/domains/playback/shared/features/player/hooks/useActiveOwnerId';
import { useQueueState } from '@/domains/playback/shared/features/player/hooks/useQueueState';
import { selectQueue } from '@/domains/playback/shared/features/player/lib/queueSelectors';
import type { OwnerQueue } from '@/domains/playback/shared/features/player/types/queueTypes';

export function useActiveQueue(): OwnerQueue {
	const ownerId = useActiveOwnerId();
	return useQueueState((state) => selectQueue(state, ownerId));
}
