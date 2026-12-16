import { StyleSheet } from 'react-native';
import type { TextStyle, ViewStyle } from 'react-native';
import { Pressable } from '@/shared/features/theme/components/Pressable';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { Text } from '@/shared/features/theme/components/Text';

type ConnectionRetryButtonProps = {
	fill: string;
	ink: string;
	onRetry: () => void;
};

export function ConnectionRetryButton({ fill, ink, onRetry }: ConnectionRetryButtonProps) {
	const { styles } = useThemedStyles(createStyles);

	return (
		<Pressable
			onPress={onRetry}
			accessibilityLabel="Réessayer"
			hitSlop={8}
			style={[styles.button, fillStyle(fill)]}
		>
			<Text style={[styles.buttonText, inkStyle(ink)]}>Réessayer</Text>
		</Pressable>
	);
}

function fillStyle(backgroundColor: string): ViewStyle {
	return { backgroundColor };
}

function inkStyle(color: string): TextStyle {
	return { color };
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		button: {
			marginLeft: theme.spacing.sm,
			paddingVertical: theme.spacing.xxs,
			paddingHorizontal: theme.spacing.sm,
			borderRadius: theme.borders.round,
		},
		buttonText: {
			fontSize: theme.typography.sizes.sm,
			fontFamily: theme.typography.families.regular,
		},
	});
	return styles;
}
