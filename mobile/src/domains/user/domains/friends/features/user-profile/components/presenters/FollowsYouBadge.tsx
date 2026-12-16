import { StyleSheet, View } from 'react-native';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { Text } from '@/shared/features/theme/components/Text';

export function FollowsYouBadge() {
	const { styles } = useThemedStyles(createStyles);

	return (
		<View style={styles.followsYouBadge}>
			<Text style={styles.followsYouText}>Vous suit</Text>
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		followsYouBadge: {
			backgroundColor: theme.colors.surface,
			paddingHorizontal: theme.spacing.sm,
			paddingVertical: theme.spacing.xxs,
			borderWidth: theme.borders.hairline,
			borderColor: theme.colors.border,
		},
		followsYouText: {
			fontSize: theme.typography.sizes.xsm,
			color: theme.colors.textSecondary,
			fontFamily: theme.typography.families.regular,
		},
	});
	return styles;
}
