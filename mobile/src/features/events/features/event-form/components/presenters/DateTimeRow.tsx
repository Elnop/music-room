import { StyleSheet, View } from 'react-native';
import { PixelIcon } from '@/shared/features/theme/components/PixelIcon';
import { Pressable } from '@/shared/features/theme/components/Pressable';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import { formatEventDate } from '@/features/events/shared/features/event-dates/eventDates';
import { Text } from '@/shared/features/theme/components/Text';
import CalenderSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/calender-solid.svg';

type DateTimeRowProps = {
	label: string;
	value: Date;
	onPress: () => void;
};

export function DateTimeRow({ label, value, onPress }: DateTimeRowProps) {
	const { styles, theme } = useThemedStyles(createStyles);
	const text = formatEventDate(value);

	return (
		<Pressable style={styles.row} onPress={onPress} accessibilityLabel={`${label} : ${text}`}>
			<View>
				<Text style={styles.label}>{label}</Text>
				<Text style={styles.value}>{text}</Text>
			</View>
			<PixelIcon icon={CalenderSolid} size={20} color={theme.colors.textSecondary} />
		</Pressable>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		row: {
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'space-between',
			padding: theme.spacing.md,
			backgroundColor: theme.colors.surface,
			borderWidth: theme.borders.hairline,
			borderColor: theme.colors.border,
		},
		label: { fontSize: theme.typography.sizes.sm, color: theme.colors.textSecondary },
		value: {
			fontSize: theme.typography.sizes.lg,
			fontFamily: theme.typography.families.semibold,
			color: theme.colors.text,
			marginTop: theme.spacing.xxs,
		},
	});
	return styles;
}
