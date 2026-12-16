import { StyleSheet, View } from 'react-native';
import { Artwork } from '@/shared/features/theme/components/Artwork';
import { Text } from '@/shared/features/theme/components/Text';
import { pixelFrame } from '@/shared/features/theme/lib/pixelFrame';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Playlist } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import { widthStyle } from '@/domains/playlists/domains/browse/shared/features/playlist-grid/lib/sizedStyles';
import { PlaylistCassetteMeta } from '@/domains/playlists/domains/browse/shared/features/playlist-grid/components/PlaylistCassetteMeta';
import type { UserSummary } from '@/shared/features/user-summary/userSummaryTypes';

type PlaylistCassetteProps = {
	playlist: Playlist;
	owner?: UserSummary | undefined;
	width: number;
};

export function PlaylistCassette({ playlist, owner, width }: PlaylistCassetteProps) {
	const { styles } = useThemedStyles(createStyles);

	return (
		<View style={widthStyle(width)}>
			<View style={styles.cover}>
				<Artwork
					uri={playlist.coverUrl || playlist.firstTrackCover}
					size={width - 6}
					iconSize={32}
				/>
			</View>
			<Text style={styles.name} numberOfLines={2}>
				{playlist.name}
			</Text>
			<PlaylistCassetteMeta playlist={playlist} owner={owner} />
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		cover: { ...pixelFrame(theme), backgroundColor: theme.colors.surfaceAlt },
		name: {
			fontSize: theme.typography.sizes.md,
			fontFamily: theme.typography.families.regular,
			color: theme.colors.text,
			lineHeight: theme.typography.lineHeights.xs,
			height: theme.typography.lineHeights.xs * 2,
			marginTop: theme.spacing.sm,
		},
	});
	return styles;
}
