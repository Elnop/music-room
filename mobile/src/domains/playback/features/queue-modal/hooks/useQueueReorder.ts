import { useCallback, useState } from 'react';
import { useQueueState } from '@/domains/playback/shared/features/player/hooks/useQueueState';
import { afterItemIdForDrop } from '@/domains/playback/features/queue-modal/lib/afterItemIdForDrop';
import type { QueueItem } from '@/domains/playback/shared/features/player/types/queueTypes';

export function useQueueReorder(upcoming: QueueItem[]) {
	const moveItem = useQueueState((state) => state.moveItem);
	const [isMoving, setIsMoving] = useState(false);

	const onReorder = useCallback(
		async (from: number, to: number) => {
			const afterItemId = afterItemIdForDrop(upcoming, from, to);
			if (afterItemId === undefined) return;
			setIsMoving(true);
			try {
				await moveItem(upcoming[from].id, afterItemId);
			} finally {
				setIsMoving(false);
			}
		},
		[upcoming, moveItem],
	);

	return { isMoving, onReorder };
}
