import { StyleSheet, View } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import type { SharedValue } from 'react-native-reanimated';
import { useContextMenu } from '@/shared/features/theme/hooks/useContextMenu';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import { useSwipeRemove } from '@/domains/playback/features/queue-modal/hooks/useSwipeRemove';
import { SwipeActionSlot } from '@/shared/features/theme/components/SwipeActionSlot';
import { TrackActionsButton } from '@/shared/features/theme/components/TrackActionsButton';
import { pixelRow } from '@/shared/features/theme/lib/pixelFrame';
import { QueueRowMain } from '@/domains/playback/features/queue-modal/components/presenters/QueueRowMain';
import { TrackDeleteAction } from '@/shared/features/theme/components/TrackDeleteAction';
import { TrackDragHandle } from '@/shared/features/theme/components/TrackDragHandle';
import type { QueueItem } from '@/domains/playback/shared/features/player/types/queueTypes';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import type {
	QueueRowActions,
	QueueRowDrag,
} from '@/domains/playback/features/queue-modal/queueModalTypes';

type QueueItemRowProps = {
	item: QueueItem;
	isCurrent?: boolean;
	actions: QueueRowActions;
	drag?: QueueRowDrag;
};

function renderRemoveAction(title: string, onDelete: () => void) {
	return (_progress: SharedValue<number>, translation: SharedValue<number>) => (
		<SwipeActionSlot side="right" translation={translation}>
			<TrackDeleteAction title={title} actionLabel="Retirer" onDelete={onDelete} />
		</SwipeActionSlot>
	);
}

export function QueueItemRow({ item, isCurrent = false, actions, drag }: QueueItemRowProps) {
	const { styles } = useThemedStyles(createStyles);
	const { swipeableRef, handleRemove } = useSwipeRemove(() => actions.onRemove(item.id));
	const contextMenu = useContextMenu(() => actions.onShowActions(item));

	return (
		<ReanimatedSwipeable
			ref={swipeableRef}
			renderRightActions={renderRemoveAction(item.track.title, handleRemove)}
			overshootRight={false}
			friction={2}
		>
			<View
				{...contextMenu}
				style={[styles.row, isCurrent && styles.rowCurrent, drag?.isDragActive && styles.rowActive]}
			>
				<QueueRowMain item={item} isCurrent={isCurrent} actions={actions} />
				<TrackActionsButton onPress={(anchor) => actions.onShowActions(item, anchor)} />
				{drag?.onDragStart && <TrackDragHandle onDragStart={drag.onDragStart} />}
			</View>
		</ReanimatedSwipeable>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		row: pixelRow(theme),
		rowCurrent: {
			backgroundColor: theme.colors.surfaceAlt,
		},
		rowActive: {
			...theme.shadows.large,
		},
	});
	return styles;
}
