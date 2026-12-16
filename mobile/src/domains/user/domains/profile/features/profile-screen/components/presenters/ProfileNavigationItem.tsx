import { StyleSheet, View } from 'react-native';
import { IconTile } from '@/shared/features/theme/components/IconTile';
import { TitleLines } from '@/shared/features/theme/components/TitleLines';
import { PixelIcon } from '@/shared/features/theme/components/PixelIcon';
import type { PixelIconSource } from '@/shared/features/theme/types/pixelIconTypes';
import { Pressable } from '@/shared/features/theme/components/Pressable';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import { keycap } from '@/shared/features/theme/lib/pixelFrame';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import AngleRightSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/angle-right-solid.svg';

type ProfileNavigationItemProps = {
	title: string;
	subtitle: string;
	icon: PixelIconSource;
	onPress: () => void;
};

export function ProfileNavigationItem({
	title,
	subtitle,
	icon,
	onPress,
}: ProfileNavigationItemProps) {
	const { styles, theme } = useThemedStyles(createStyles);

	return (
		<View style={styles.buttonContainer}>
			<Pressable style={styles.menuButton} onPress={onPress} accessibilityLabel={title}>
				<IconTile icon={icon} size="badge" framed />
				<TitleLines title={title} subtitle={subtitle} size="regular" />
				<PixelIcon icon={AngleRightSolid} size={20} color={theme.colors.textSecondary} />
			</Pressable>
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		buttonContainer: {
			paddingHorizontal: theme.spacing.lg,
			marginTop: theme.spacing.md,
		},
		menuButton: {
			...keycap(theme),
			flexDirection: 'row',
			alignItems: 'center',
			backgroundColor: theme.colors.surfaceAlt,
			padding: theme.spacing.md,
		},
	});
	return styles;
}
