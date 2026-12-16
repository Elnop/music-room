import { useMemo } from 'react';
import { useActiveQueue } from '@/domains/playback/shared/features/player/hooks/useActiveQueue';
import { splitQueue } from '@/domains/playback/features/queue-modal/lib/splitQueue';
import type { QueueSplit } from '@/domains/playback/features/queue-modal/queueModalTypes';

export function useQueueSplit(): QueueSplit {
	const { items, currentItemId } = useActiveQueue();
	return useMemo(() => splitQueue(items, currentItemId), [items, currentItemId]);
}
