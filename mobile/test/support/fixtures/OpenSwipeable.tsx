import { useImperativeHandle } from 'react';
import type { ReactNode, Ref } from 'react';
import { View } from 'react-native';
import type { SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import { swipeableMethods } from '@test-support/swipeableMethods';

type ActionRenderer = (
	progress: { value: number },
	translation: { value: number },
	methods: SwipeableMethods,
) => ReactNode;

type OpenSwipeableProps = {
	ref?: Ref<SwipeableMethods>;
	children?: ReactNode;
	renderLeftActions?: ActionRenderer;
	renderRightActions?: ActionRenderer;
};

export function OpenSwipeable({
	ref,
	children,
	renderLeftActions,
	renderRightActions,
}: OpenSwipeableProps) {
	useImperativeHandle(ref, () => swipeableMethods, []);
	const progress = { value: 1 };
	const translation = { value: 0 };
	return (
		<View>
			{renderLeftActions?.(progress, translation, swipeableMethods)}
			{renderRightActions?.(progress, translation, swipeableMethods)}
			{children}
		</View>
	);
}
