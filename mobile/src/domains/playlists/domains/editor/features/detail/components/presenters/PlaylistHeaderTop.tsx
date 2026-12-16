import { StyleSheet, View } from 'react-native';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { PlaylistWithTracks } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import type { headerFacts } from '@/domains/playlists/domains/editor/features/detail/lib/headerFacts';
import { CoverText } from '@/domains/playlists/domains/editor/features/detail/components/presenters/CoverText';
import { PlaylistCover } from '@/domains/playlists/domains/editor/features/detail/components/presenters/PlaylistCover';
import { PlaylistBadges } from '@/domains/playlists/domains/editor/features/detail/components/presenters/PlaylistBadges';
import { PlaylistPeople } from '@/domains/playlists/domains/editor/features/detail/components/presenters/PlaylistPeople';

type PlaylistHeaderTopProps = {
	playlist: PlaylistWithTracks;
	facts: ReturnType<typeof headerFacts>;
	titleColor: string;
};

export function PlaylistHeaderTop({ playlist, facts, titleColor }: PlaylistHeaderTopProps) {
	const { styles } = useThemedStyles(createStyles);

	return (
		<View style={styles.top}>
			<PlaylistCover playlist={playlist} size={128} />
			<View style={styles.side}>
				<CoverText variant="name" color={titleColor}>
					{playlist.name}
				</CoverText>
				<PlaylistBadges playlist={playlist} />
				<PlaylistPeople playlist={playlist} facts={facts} />
			</View>
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		top: { flexDirection: 'row', alignItems: 'flex-end', gap: theme.spacing.md },
		side: { flex: 1, gap: theme.spacing.sm },
	});
	return styles;
}
