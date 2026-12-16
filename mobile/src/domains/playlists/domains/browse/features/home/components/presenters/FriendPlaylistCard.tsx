import { StyleSheet } from 'react-native';
import { Pressable } from '@/shared/features/theme/components/Pressable';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Playlist } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import { playlistCardLabel } from '@/domains/playlists/domains/browse/shared/features/playlist-grid/lib/playlistLabels';
import { PlaylistCassette } from '@/domains/playlists/domains/browse/shared/features/playlist-grid/components/PlaylistCassette';
import { FRIEND_CARD_WIDTH } from '@/domains/playlists/domains/browse/features/home/friendCardConfig';
import type { UserSummary } from '@/shared/features/user-summary/userSummaryTypes';

type FriendPlaylistCardProps = {
	friend: UserSummary;
	playlist: Playlist;
	onPress: () => void;
};

export function FriendPlaylistCard({ friend, playlist, onPress }: FriendPlaylistCardProps) {
	const { styles } = useThemedStyles(createStyles);

	return (
		<Pressable
			style={styles.card}
			onPress={onPress}
			accessibilityLabel={playlistCardLabel(playlist.name, friend)}
		>
			<PlaylistCassette playlist={playlist} owner={friend} width={FRIEND_CARD_WIDTH} />
		</Pressable>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		card: { marginRight: theme.spacing.md },
	});
	return styles;
}
