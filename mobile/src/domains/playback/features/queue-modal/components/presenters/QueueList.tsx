import { ReorderableList } from '@/shared/features/theme/components/ReorderableList';
import { QueueListEmpty } from '@/domains/playback/features/queue-modal/components/presenters/QueueListEmpty';
import { QueueItemRow } from '@/domains/playback/features/queue-modal/components/presenters/QueueItemRow';
import { QueueCurrentSection } from '@/domains/playback/features/queue-modal/components/presenters/QueueCurrentSection';
import { useQueueModalStyles } from '@/domains/playback/features/queue-modal/hooks/useQueueModalStyles';
import type { QueueItem } from '@/domains/playback/shared/features/player/types/queueTypes';
import type {
	QueueListState,
	QueueRowActions,
} from '@/domains/playback/features/queue-modal/queueModalTypes';

type QueueListProps = {
	list: QueueListState;
	rowActions: QueueRowActions;
};

export function QueueList({ list, rowActions }: QueueListProps) {
	const styles = useQueueModalStyles();
	const { current, isMoving } = list;
	const header = current ? (
		<QueueCurrentSection current={current} rowActions={rowActions} />
	) : undefined;

	return (
		<ReorderableList<QueueItem>
			data={list.upcoming}
			keyExtractor={(item) => item.id}
			onReorder={list.onReorder}
			dragEnabled={!isMoving}
			ListHeaderComponent={header}
			ListEmptyComponent={<QueueListEmpty hasCurrent={current !== null} />}
			contentContainerStyle={styles.listContent}
			renderItem={({ item, drag, isActive }) => (
				<QueueItemRow
					item={item}
					actions={rowActions}
					drag={{ onDragStart: isMoving ? undefined : drag, isDragActive: isActive }}
				/>
			)}
		/>
	);
}
