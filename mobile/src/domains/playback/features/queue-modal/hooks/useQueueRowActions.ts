import { useCallback } from 'react';
import { useQueueState } from '@/domains/playback/shared/features/player/hooks/useQueueState';
import type { QueueRowActions } from '@/domains/playback/features/queue-modal/queueModalTypes';

export function useQueueRowActions(
	onShowActions: QueueRowActions['onShowActions'],
): QueueRowActions {
	const playItem = useQueueState((state) => state.playItem);
	const onRemove = useQueueState((state) => state.removeItem);
	const onPlay = useCallback(
		(itemId: string) => {
			void playItem(itemId);
		},
		[playItem],
	);
	return { onPlay, onRemove, onShowActions };
}
