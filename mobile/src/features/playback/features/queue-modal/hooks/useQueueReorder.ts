import { useCallback, useState } from 'react';
import { useQueueState } from '@/features/playback/shared/features/player/hooks/useQueueState';
import { afterItemIdForDrop } from '@/shared/features/tracks/lib/moveTarget';
import type { QueueItem } from '@/features/playback/shared/features/player/types/queueTypes';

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
