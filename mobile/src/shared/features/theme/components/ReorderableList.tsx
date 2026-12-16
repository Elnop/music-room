import type { FlatListProps } from 'react-native';
import { runOnJS } from 'react-native-reanimated';
import LibReorderableList from 'react-native-reorderable-list';
import { ReorderableCell } from '@/shared/features/theme/components/ReorderableCell';
import { useDragDecisionGesture } from '@/shared/features/theme/hooks/useDragDecisionGesture';
import { useSwipeListClose } from '@/shared/features/theme/hooks/useSwipeListClose';
import { useOptimisticReorder } from '@/shared/features/theme/hooks/useOptimisticReorder';
import { hapticSelection } from '@/shared/features/theme/lib/haptics';
import type {
	DragDecision,
	ReorderableKeyExtractor,
	ReorderableRenderItem,
	ReorderHandler,
} from '@/shared/features/theme/types/reorderableTypes';

type PassThroughProps<T> = Pick<
	FlatListProps<T>,
	| 'ListHeaderComponent'
	| 'ListEmptyComponent'
	| 'contentContainerStyle'
	| 'showsVerticalScrollIndicator'
	| 'refreshControl'
	| 'extraData'
>;

type ReorderableListProps<T> = PassThroughProps<T> & {
	data: T[];
	keyExtractor: ReorderableKeyExtractor<T>;
	renderItem: ReorderableRenderItem<T>;
	onReorder: ReorderHandler;
	dragEnabled?: boolean;
};

function handleDragEdge() {
	'worklet';
	runOnJS(hapticSelection)();
}

function cellRenderer<T>(renderItem: ReorderableRenderItem<T>, drag: DragDecision) {
	return ({ item, index }: { item: T; index: number }) => (
		<ReorderableCell item={item} index={index} renderItem={renderItem} drag={drag} />
	);
}

export function ReorderableList<T>({
	data,
	renderItem,
	onReorder,
	...listProps
}: ReorderableListProps<T>) {
	const { items, handleReorder } = useOptimisticReorder(data, onReorder);
	const drag = useDragDecisionGesture();

	return (
		<LibReorderableList
			{...listProps}
			{...useSwipeListClose()}
			data={items}
			renderItem={cellRenderer(renderItem, drag)}
			onReorder={handleReorder}
			onDragStart={handleDragEdge}
			onDragEnd={handleDragEdge}
			dragEnabled={listProps.dragEnabled ?? true}
			panGesture={drag.panGesture}
			shouldUpdateActiveItem
		/>
	);
}
