import { useQueueActionSheet } from '@/domains/playback/features/queue-modal/hooks/useQueueActionSheet';
import { useQueueReorder } from '@/domains/playback/features/queue-modal/hooks/useQueueReorder';
import { useQueueRowActions } from '@/domains/playback/features/queue-modal/hooks/useQueueRowActions';
import { useQueueSplit } from '@/domains/playback/features/queue-modal/hooks/useQueueSplit';

export function useQueueModal() {
	const split = useQueueSplit();
	const reorder = useQueueReorder(split.upcoming);
	const actionSheet = useQueueActionSheet();
	const rowActions = useQueueRowActions(actionSheet.onShowActions);
	return { list: { ...split, ...reorder }, rowActions, actionSheet };
}
