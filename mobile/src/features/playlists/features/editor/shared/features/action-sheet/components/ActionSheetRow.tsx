import { StyleSheet } from 'react-native';
import { PixelIcon } from '@/shared/features/theme/components/PixelIcon';
import type { PixelIconSource } from '@/shared/features/theme/types/pixelIconTypes';
import { Pressable } from '@/shared/features/theme/components/Pressable';
import { ActionSheetRowLabel } from '@/features/playlists/features/editor/shared/features/action-sheet/components/ActionSheetRowLabel';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import AngleRightSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/angle-right-solid.svg';

type ActionSheetRowProps = {
	icon: PixelIconSource;
	label: string;
	onPress: () => void;
	detail?: string | undefined;
	destructive?: boolean | undefined;
	chevron?: boolean | undefined;
};

export function ActionSheetRow({
	icon,
	label,
	onPress,
	detail,
	destructive = false,
	chevron = false,
}: ActionSheetRowProps) {
	const { styles, theme } = useThemedStyles(createStyles);
	const color = destructive ? theme.colors.error : theme.colors.text;

	return (
		<Pressable style={styles.row} onPress={onPress} accessibilityLabel={label}>
			<PixelIcon icon={icon} size={22} color={color} style={styles.icon} />
			<ActionSheetRowLabel label={label} detail={detail} destructive={destructive} />
			{chevron && <PixelIcon icon={AngleRightSolid} size={20} color={theme.colors.textSecondary} />}
		</Pressable>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		row: {
			flexDirection: 'row',
			alignItems: 'center',
			paddingHorizontal: theme.spacing.lg,
			paddingVertical: theme.spacing.mds,
		},
		icon: {
			marginRight: theme.spacing.md,
		},
	});
	return styles;
}
