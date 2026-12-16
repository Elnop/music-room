import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import type { ViewInstance } from 'react-native';
import { PixelIcon } from '@/shared/features/theme/components/PixelIcon';
import { Pressable } from '@/shared/features/theme/components/Pressable';
import { useMeasuredPress } from '@/shared/features/theme/hooks/useMeasuredPress';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { MenuAnchor } from '@/shared/features/theme/types/menuTypes';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import EllipsesHorizontalSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/ellipses-horizontal-solid.svg';

type TrackActionsButtonProps = {
	onPress: (anchor?: MenuAnchor) => void;
};

export function TrackActionsButton({ onPress }: TrackActionsButtonProps) {
	const { styles, theme } = useThemedStyles(createStyles);
	const button = useRef<ViewInstance>(null);
	const press = useMeasuredPress(button, onPress);
	return (
		<View ref={button} collapsable={false}>
			<Pressable onPress={press} hitSlop={10} style={styles.button} accessibilityLabel="Actions">
				<PixelIcon icon={EllipsesHorizontalSolid} size={20} color={theme.colors.textSecondary} />
			</Pressable>
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		button: {
			width: theme.controls.iconButton,
			height: theme.controls.iconButton,
			alignItems: 'center',
			justifyContent: 'center',
			marginLeft: theme.spacing.xs,
		},
	});
	return styles;
}
