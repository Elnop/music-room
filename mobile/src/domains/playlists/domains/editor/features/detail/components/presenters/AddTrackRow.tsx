import { StyleSheet, View } from 'react-native';
import { PixelIcon } from '@/shared/features/theme/components/PixelIcon';
import { Text } from '@/shared/features/theme/components/Text';
import { Pressable } from '@/shared/features/theme/components/Pressable';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import PlusSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/plus-solid.svg';

type AddTrackRowProps = {
	onPress: () => void;
};

export function AddTrackRow({ onPress }: AddTrackRowProps) {
	const { styles, theme } = useThemedStyles(createStyles);

	return (
		<Pressable style={styles.row} onPress={onPress} accessibilityLabel="Ajouter un titre">
			<View style={styles.icon}>
				<PixelIcon icon={PlusSolid} size={24} color={theme.colors.textSecondary} />
			</View>
			<Text style={styles.text}>Ajouter un titre</Text>
		</Pressable>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		row: {
			flexDirection: 'row',
			alignItems: 'center',
			alignSelf: 'stretch',
			paddingVertical: theme.spacing.sm,
			paddingHorizontal: theme.spacing.md,
		},
		icon: {
			width: theme.controls.addTrackTile,
			height: theme.controls.addTrackTile,
			backgroundColor: theme.colors.surfaceAlt,
			justifyContent: 'center',
			alignItems: 'center',
		},
		text: {
			fontSize: theme.typography.sizes.md,
			fontFamily: theme.typography.families.regular,
			color: theme.colors.textSecondary,
			marginLeft: theme.spacing.md,
		},
	});
	return styles;
}
