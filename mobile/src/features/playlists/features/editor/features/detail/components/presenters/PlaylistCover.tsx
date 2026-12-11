import { StyleSheet, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { Artwork } from '@/shared/features/theme/components/Artwork';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { PlaylistWithTracks } from '@/features/playlists/shared/features/playlist/playlistTypes';

type PlaylistCoverProps = {
	playlist: PlaylistWithTracks;
	size?: number;
	style?: StyleProp<ViewStyle>;
};

export function PlaylistCover({ playlist, size = 200, style }: PlaylistCoverProps) {
	const { styles } = useThemedStyles(createStyles);

	return (
		<View style={[styles.cover, style]}>
			<Artwork uri={playlist.coverUrl || playlist.tracks[0]?.albumArt} size={size} iconSize={64} />
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		cover: {
			backgroundColor: theme.colors.surfaceAlt,
			borderWidth: theme.borders.thick,
			borderColor: theme.colors.border,
			...theme.shadows.large,
		},
	});
	return styles;
}
