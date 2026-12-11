import { StyleSheet } from 'react-native';
import { Pressable } from '@/shared/features/theme/components/Pressable';
import { useContextMenu } from '@/shared/features/theme/hooks/useContextMenu';
import { useGridTileWidth } from '@/shared/features/theme/hooks/useGridTileWidth';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Playlist } from '@/features/playlists/shared/features/playlist/playlistTypes';
import { playlistCardLabel } from '@/features/playlists/features/browse/shared/features/playlist-grid/lib/playlistLabels';
import { widthStyle } from '@/features/playlists/features/browse/shared/features/playlist-grid/lib/sizedStyles';
import { PlaylistCassette } from '@/features/playlists/features/browse/shared/features/playlist-grid/components/PlaylistCassette';

type PlaylistGridCardProps = {
	playlist: Playlist;
	onPress: () => void;
	onShowActions?: (() => void) | undefined;
};

export function PlaylistGridCard({ playlist, onPress, onShowActions }: PlaylistGridCardProps) {
	const { styles } = useThemedStyles(createStyles);
	const width = useGridTileWidth();
	const { owner } = playlist;
	const contextMenu = useContextMenu(onShowActions);

	return (
		<Pressable
			{...contextMenu}
			style={[styles.tile, widthStyle(width)]}
			onPress={onPress}
			accessibilityLabel={playlistCardLabel(playlist.name, owner)}
		>
			<PlaylistCassette playlist={playlist} owner={owner} width={width} />
		</Pressable>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		tile: { marginBottom: theme.spacing.lg },
	});
	return styles;
}
