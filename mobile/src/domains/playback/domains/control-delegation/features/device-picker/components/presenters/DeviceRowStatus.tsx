import { ActivityIndicator, StyleSheet } from 'react-native';
import { Text } from '@/shared/features/theme/components/Text';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';

type DeviceRowStatusProps = {
	pending: boolean;
	active: boolean;
};

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		activeBadge: {
			fontSize: theme.typography.sizes.sm,
			fontFamily: theme.typography.families.regular,
			color: theme.colors.primary,
		},
	});
	return styles;
}

export function DeviceRowStatus({ pending, active }: DeviceRowStatusProps) {
	const { styles, theme } = useThemedStyles(createStyles);

	if (pending) return <ActivityIndicator size="small" color={theme.colors.primary} />;
	return active ? <Text style={styles.activeBadge}>En cours</Text> : null;
}
