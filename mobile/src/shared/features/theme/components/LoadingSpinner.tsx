import { View, StyleSheet } from 'react-native';
import { LoadingIndicator } from '@/shared/features/theme/components/LoadingIndicator';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import type { LoadingSize, LoadingVariant } from '@/shared/features/theme/types/loadingTypes';
import { Text } from '@/shared/features/theme/components/Text';

type LoadingSpinnerProps = {
	size?: LoadingSize;
	message?: string;
	fullScreen?: boolean;
	variant?: LoadingVariant;
};

export function LoadingSpinner({
	size = 'large',
	message,
	fullScreen = false,
	variant = 'logo',
}: LoadingSpinnerProps) {
	const { styles } = useThemedStyles(createStyles);

	return (
		<View style={[styles.container, fullScreen && styles.fullScreen]}>
			<LoadingIndicator size={size} variant={variant} />
			{message && <Text style={styles.message}>{message}</Text>}
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		container: {
			justifyContent: 'center',
			alignItems: 'center',
			padding: theme.spacing.lg,
		},
		fullScreen: {
			flex: 1,
			backgroundColor: theme.colors.background,
		},
		message: {
			marginTop: theme.spacing.md,
			fontSize: theme.typography.sizes.sm,
			color: theme.colors.textSecondary,
			fontFamily: theme.typography.families.regular,
		},
	});
	return styles;
}
