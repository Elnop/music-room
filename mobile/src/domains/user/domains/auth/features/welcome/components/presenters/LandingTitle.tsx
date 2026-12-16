import { StyleSheet } from 'react-native';
import { Text } from '@/shared/features/theme/components/Text';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';

type LandingTitleProps = {
	title: string;
};

export function LandingTitle({ title }: LandingTitleProps) {
	const { styles } = useThemedStyles(createStyles);

	return (
		<Text style={styles.title} accessibilityRole="header">
			{title}
		</Text>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		title: {
			fontSize: theme.typography.sizes.xl,
			fontFamily: theme.typography.families.regular,
			color: theme.colors.text,
		},
	});
	return styles;
}
