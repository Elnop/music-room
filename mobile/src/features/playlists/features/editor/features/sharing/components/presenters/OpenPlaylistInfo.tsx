import { StyleSheet, View } from 'react-native';
import { PixelIcon } from '@/shared/features/theme/components/PixelIcon';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import { createSharingStyles } from '@/features/playlists/features/editor/features/sharing/components/presenters/createSharingStyles';
import { Text } from '@/shared/features/theme/components/Text';
import InfoCircleSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/info-circle-solid.svg';

export function OpenPlaylistInfo() {
	const { styles: shared } = useThemedStyles(createSharingStyles);
	const { styles, theme } = useThemedStyles(createStyles);

	return (
		<View style={[shared.card, styles.card]}>
			<PixelIcon icon={InfoCircleSolid} size={28} color={theme.colors.primary} />
			<View style={styles.content}>
				<Text style={styles.title}>Playlist ouverte</Text>
				<Text style={styles.text}>
					Cette playlist est publique : tout le monde peut ajouter ou retirer des titres.
				</Text>
			</View>
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		card: {
			flexDirection: 'row',
			padding: theme.spacing.lg,
			marginBottom: theme.spacing.lg,
			gap: theme.spacing.md,
		},
		content: { flex: 1 },
		title: {
			fontSize: theme.typography.sizes.md,
			fontFamily: theme.typography.families.semibold,
			color: theme.colors.text,
			marginBottom: theme.spacing.xs,
		},
		text: {
			fontSize: theme.typography.sizes.sm,
			color: theme.colors.textSecondary,
			lineHeight: theme.typography.lineHeights.sm,
		},
	});
	return styles;
}
