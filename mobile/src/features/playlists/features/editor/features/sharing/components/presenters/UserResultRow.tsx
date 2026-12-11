import { StyleSheet, View } from 'react-native';
import { PixelIcon } from '@/shared/features/theme/components/PixelIcon';
import { Avatar } from '@/shared/features/theme/components/Avatar';
import { Pressable } from '@/shared/features/theme/components/Pressable';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { UserSummary } from '@/features/playlists/shared/features/playlist/playlistTypes';
import { createSharingStyles } from '@/features/playlists/features/editor/features/sharing/components/presenters/createSharingStyles';
import { UserNameLines } from '@/shared/features/theme/components/UserNameLines';
import PlusSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/plus-solid.svg';

type UserResultRowProps = {
	user: UserSummary;
	busy: boolean;
	onAdd: (user: UserSummary) => void;
};

export function UserResultRow({ user, busy, onAdd }: UserResultRowProps) {
	const { styles: shared } = useThemedStyles(createSharingStyles);
	const { styles, theme } = useThemedStyles(createStyles);

	return (
		<Pressable
			style={[shared.card, shared.row]}
			onPress={() => onAdd(user)}
			disabled={busy}
			accessibilityLabel={`Ajouter ${user.username}`}
		>
			<Avatar size="md" name={user.displayName || user.username} uri={user.avatarUrl} />
			<View style={styles.info}>
				<UserNameLines username={user.username} displayName={user.displayName} />
			</View>
			<View style={styles.addButton}>
				<PixelIcon icon={PlusSolid} size={24} color={theme.colors.onColor} />
			</View>
		</Pressable>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		info: { flex: 1, marginLeft: theme.spacing.md },
		addButton: {
			width: theme.controls.rowIcon,
			height: theme.controls.rowIcon,
			backgroundColor: theme.colors.primary,
			alignItems: 'center',
			justifyContent: 'center',
		},
	});
	return styles;
}
