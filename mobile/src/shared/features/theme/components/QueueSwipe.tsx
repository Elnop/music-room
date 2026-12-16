import React, { useRef } from 'react';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import type { SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import { QueueSwipeAction } from '@/shared/features/theme/components/QueueSwipeAction';
import { SwipeActionSlot } from '@/shared/features/theme/components/SwipeActionSlot';
import type { SharedValue } from 'react-native-reanimated';

type QueueSwipeProps = {
	children: React.ReactNode;
	onAddToQueue?: (() => void) | undefined;
	rightActions?: React.ReactNode | undefined;
};

function renderQueueAction(_progress: SharedValue<number>, translation: SharedValue<number>) {
	return (
		<SwipeActionSlot side="left" translation={translation}>
			<QueueSwipeAction />
		</SwipeActionSlot>
	);
}

function renderRightActions(actions: React.ReactNode) {
	return (_progress: SharedValue<number>, translation: SharedValue<number>) => (
		<SwipeActionSlot side="right" translation={translation}>
			{actions}
		</SwipeActionSlot>
	);
}

export function QueueSwipe({ children, onAddToQueue, rightActions }: QueueSwipeProps) {
	const swipeableRef = useRef<SwipeableMethods>(null);

	function handleOpen(direction: 'left' | 'right') {
		if (direction !== 'right') return;
		swipeableRef.current?.close();
		onAddToQueue?.();
	}

	return (
		<ReanimatedSwipeable
			ref={swipeableRef}
			{...(onAddToQueue && { renderLeftActions: renderQueueAction })}
			{...(rightActions && { renderRightActions: renderRightActions(rightActions) })}
			onSwipeableOpen={handleOpen}
			overshootLeft={false}
			overshootRight={false}
			friction={2}
			enabled={Boolean(onAddToQueue) || Boolean(rightActions)}
		>
			{children}
		</ReanimatedSwipeable>
	);
}
