import { useEffect } from 'react';
import type { ComponentProps } from 'react';
import { View } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import {
	markRowClosed,
	markRowOpen,
	markRowTouched,
} from '@/shared/features/theme/lib/openSwipeRow';
import type { SwipeRowRef } from '@/shared/features/theme/types/swipeRowTypes';

type SwipeRowProps = Omit<ComponentProps<typeof ReanimatedSwipeable>, 'ref'> & {
	swipeableRef: SwipeRowRef;
};

export function SwipeRow({ swipeableRef, children, ...swipeableProps }: SwipeRowProps) {
	useEffect(() => () => markRowClosed(swipeableRef), [swipeableRef]);

	return (
		<View onTouchStart={() => markRowTouched(swipeableRef)}>
			<ReanimatedSwipeable
				{...swipeableProps}
				ref={swipeableRef}
				onSwipeableWillOpen={() => markRowOpen(swipeableRef)}
				onSwipeableClose={() => markRowClosed(swipeableRef)}
			>
				{children}
			</ReanimatedSwipeable>
		</View>
	);
}
