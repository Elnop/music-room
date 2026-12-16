import React, { useRef } from 'react';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import type { SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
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
	const swipeableRef = useRef<SwipeableMethods>(null);

	function handleOpen(direction: 'left' | 'right') {
		if (direction !== 'left') return;
		swipeableRef.current?.close();
		onAddToQueue?.();
	}

	return (
		<ReanimatedSwipeable
			ref={swipeableRef}
			{...(onAddToQueue && { renderLeftActions: renderQueueAction })}
			{...(rightActions && { renderRightActions: () => rightActions })}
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
