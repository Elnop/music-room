import React from 'react';
import { StyleSheet, View } from 'react-native';
import { PixelIcon } from '@/shared/features/theme/components/PixelIcon';
import type { PixelIconSource } from '@/shared/features/theme/types/pixelIconTypes';
import { Pressable } from '@/shared/features/theme/components/Pressable';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import { SectionHeaderLabel } from '@/shared/features/theme/components/SectionHeaderLabel';
import AngleRightSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/angle-right-solid.svg';
import ChevronDownSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/chevron-down-solid.svg';

type SectionHeaderProps = {
	icon: PixelIconSource;
	title: string;
	count: number;
	open?: boolean;
	onToggle?: () => void;
	action?: React.ReactNode;
};

export function SectionHeader({ icon, title, count, open, onToggle, action }: SectionHeaderProps) {
	const { styles, theme } = useThemedStyles(createStyles);

	const label = <SectionHeaderLabel icon={icon} count={count} />;

	if (!onToggle) {
		return (
			<View style={styles.header} accessible accessibilityRole="header" accessibilityLabel={title}>
				{label}
				{action}
			</View>
		);
	}

	return (
		<Pressable style={styles.header} onPress={onToggle} accessibilityLabel={title}>
			{label}
			<PixelIcon
				icon={open ? ChevronDownSolid : AngleRightSolid}
				size={20}
				color={theme.colors.textSecondary}
			/>
		</Pressable>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		header: {
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'space-between',
			paddingHorizontal: theme.spacing.md,
			marginBottom: theme.spacing.md,
		},
	});
	return styles;
}
