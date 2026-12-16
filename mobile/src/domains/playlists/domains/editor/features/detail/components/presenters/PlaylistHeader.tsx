import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/shared/features/theme/components/Text';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { PlaylistWithTracks } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import { headerFacts } from '@/domains/playlists/domains/editor/features/detail/lib/headerFacts';
import { PlaylistHeaderTop } from '@/domains/playlists/domains/editor/features/detail/components/presenters/PlaylistHeaderTop';
import { PlaylistHeaderActions } from '@/domains/playlists/domains/editor/features/detail/components/presenters/PlaylistHeaderActions';

type PlaylistHeaderProps = {
	playlist: PlaylistWithTracks;
	playButton: React.ReactNode;
	titleColor: string;
	canEdit: boolean;
	onAddTrack: () => void;
};

export function PlaylistHeader({
	playlist,
	playButton,
	titleColor,
	canEdit,
	onAddTrack,
}: PlaylistHeaderProps) {
	const { styles } = useThemedStyles(createStyles);
	const facts = headerFacts(playlist);

	return (
		<View style={styles.container}>
			<PlaylistHeaderTop playlist={playlist} facts={facts} titleColor={titleColor} />
			{Boolean(playlist.description) && (
				<Text style={styles.description}>{playlist.description}</Text>
			)}
			<PlaylistHeaderActions
				playlist={playlist}
				facts={facts}
				playButton={playButton}
				onAddTrack={canEdit ? onAddTrack : undefined}
			/>
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		container: { padding: theme.spacing.md, gap: theme.spacing.md },
		description: { fontSize: theme.typography.sizes.md, color: theme.colors.textSecondary },
	});
	return styles;
}
