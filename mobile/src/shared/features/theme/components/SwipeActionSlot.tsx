import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';

type SwipeActionSlotProps = {
	side: 'left' | 'right';
	translation: SharedValue<number>;
	children: ReactNode;
};

export function SwipeActionSlot({ side, translation, children }: SwipeActionSlotProps) {
	const { styles, theme } = useThemedStyles(createStyles);
	const width = theme.controls.swipeAction;
	const offset = side === 'left' ? -width : width;
	const animatedStyle = useAnimatedStyle(() => ({
		transform: [{ translateX: translation.value + offset }],
	}));

	return <Animated.View style={[styles.slot, animatedStyle]}>{children}</Animated.View>;
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		slot: {
			width: theme.controls.swipeAction,
			height: '100%',
		},
	});
	return styles;
}
