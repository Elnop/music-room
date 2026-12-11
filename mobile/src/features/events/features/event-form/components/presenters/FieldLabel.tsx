import { StyleSheet } from 'react-native';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import { Text } from '@/shared/features/theme/components/Text';

type FieldLabelProps = {
	label: string;
};

export function FieldLabel({ label }: FieldLabelProps) {
	const { styles } = useThemedStyles(createStyles);
	return <Text style={styles.label}>{label}</Text>;
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		label: {
			fontSize: theme.typography.sizes.md,
			fontFamily: theme.typography.families.semibold,
			color: theme.colors.text,
			marginBottom: theme.spacing.sm,
		},
	});
	return styles;
}
