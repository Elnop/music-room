import type { TextStyle, ViewStyle } from 'react-native';
import type { Theme } from '@/shared/features/theme/types/themeTypes';

export function dialogStyles(theme: Theme): { body: ViewStyle; title: TextStyle } {
	return {
		body: { padding: theme.spacing.lg },
		title: {
			fontSize: theme.typography.sizes.xl,
			fontFamily: theme.typography.families.regular,
			color: theme.colors.text,
		},
	};
}
