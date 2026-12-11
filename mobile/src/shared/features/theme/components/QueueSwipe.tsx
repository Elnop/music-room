import React from 'react';
import { Swipeable } from 'react-native-gesture-handler';
import { QueueSwipeAction } from '@/shared/features/theme/components/QueueSwipeAction';

type QueueSwipeProps = {
	children: React.ReactNode;
	onAddToQueue?: (() => void) | undefined;
	rightActions?: React.ReactNode | undefined;
};

function renderQueueAction() {
	return <QueueSwipeAction />;
}

export function QueueSwipe({ children, onAddToQueue, rightActions }: QueueSwipeProps) {
	function handleOpen(direction: 'left' | 'right', swipeable: Swipeable) {
		if (direction !== 'left') return;
		swipeable.close();
		onAddToQueue?.();
	}

	return (
		<Swipeable
			{...(onAddToQueue && { renderLeftActions: renderQueueAction })}
			{...(rightActions && { renderRightActions: () => rightActions })}
			onSwipeableOpen={handleOpen}
			overshootLeft={false}
			overshootRight={false}
			friction={2}
			enabled={Boolean(onAddToQueue) || Boolean(rightActions)}
		>
			{children}
		</Swipeable>
	);
}
