import React from 'react';
import { StyleSheet } from 'react-native';
import type { TextProps } from 'react-native';
import { Text } from '@/shared/features/theme/components/Text';
import { displayText } from '@/shared/features/theme/lib/pixelFrame';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { useTheme } from '@/shared/features/theme/hooks/useTheme';

type CoverTextProps = TextProps & {
	color: string;
	variant: 'name' | 'wideName' | 'kind';
};

export function CoverText({ color, variant, ...props }: CoverTextProps) {
	const { theme } = useTheme();
	const styles = React.useMemo(() => createStyles(theme, color), [theme, color]);

	const style = { name: styles.name, wideName: styles.wideName, kind: styles.kind }[variant];

	return <Text {...props} style={style} />;
}

function createStyles(theme: Theme, color: string) {
	const styles = StyleSheet.create({
		name: {
			...displayText(theme, theme.typography.sizes.xxl),
			color,
			textShadowColor: theme.colors.shadow,
			textShadowOffset: { width: theme.borders.thick, height: theme.borders.thick },
			textShadowRadius: 0,
		},
		wideName: { ...displayText(theme, 40), color, marginTop: theme.spacing.xs },
		kind: {
			fontSize: theme.typography.sizes.sm,
			fontFamily: theme.typography.families.regular,
			color,
		},
	});
	return styles;
}
