import { StyleSheet, View } from 'react-native';
import type { TextStyle, ViewStyle } from 'react-native';
import { PixelIcon } from '@/shared/features/theme/components/PixelIcon';
import { Text } from '@/shared/features/theme/components/Text';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import { pixelFrame } from '@/shared/features/theme/lib/pixelFrame';
import type { TagChipProps } from '@/shared/features/theme/types/tagChipTypes';
import type { Theme } from '@/shared/features/theme/types/themeTypes';

const SIZES = {
	sm: { padding: 6, fontSize: 12, icon: 12 },
	md: { padding: 8, fontSize: 14, icon: 18 },
	lg: { padding: 10, fontSize: 16, icon: 24 },
} as const;

type TagChipBodyProps = Required<Omit<TagChipProps, 'onPress'>>;

function chipSizeStyle(padding: number): ViewStyle {
	return { padding, paddingHorizontal: padding * 1.5 };
}

function backgroundStyle(color: string): ViewStyle {
	return { backgroundColor: color };
}

function fontSizeStyle(fontSize: number): TextStyle {
	return { fontSize };
}

export function TagChipBody({ label, color, icon, selected, disabled, size }: TagChipBodyProps) {
	const { styles, theme } = useThemedStyles(createStyles);
	const metrics = SIZES[size];
	const ink = selected ? theme.colors.onColor : color;

	return (
		<View
			style={[
				styles.chip,
				chipSizeStyle(metrics.padding),
				selected && backgroundStyle(color),
				disabled && styles.disabled,
			]}
		>
			<PixelIcon icon={icon} size={metrics.icon} color={ink} />
			<Text
				style={[styles.label, fontSizeStyle(metrics.fontSize), selected && styles.labelSelected]}
			>
				{label}
			</Text>
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		chip: {
			...pixelFrame(theme),
			flexDirection: 'row',
			alignItems: 'center',
			gap: theme.spacing.xs,
			backgroundColor: theme.colors.surfaceAlt,
		},
		disabled: { opacity: 0.5 },
		label: { color: theme.colors.text, fontFamily: theme.typography.families.medium },
		labelSelected: { color: theme.colors.onColor, fontFamily: theme.typography.families.semibold },
	});
	return styles;
}
