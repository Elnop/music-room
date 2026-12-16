import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ShareLinkButton } from '@/shared/features/theme/components/ShareLinkButton';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import { playlistLink } from '@/shared/features/share-links/shareLinks';
import type { PlaylistWithTracks } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import { PlaylistByline } from '@/domains/playlists/domains/editor/features/detail/components/presenters/PlaylistByline';
import { Text } from '@/shared/features/theme/components/Text';
import { PlaylistWideTitle } from '@/domains/playlists/domains/editor/features/detail/components/presenters/PlaylistWideTitle';

type PlaylistWideDetailsProps = {
	playlist: PlaylistWithTracks;
	playButton: React.ReactNode;
	titleColor: string;
};

export function PlaylistWideDetails({
	playlist,
	playButton,
	titleColor,
}: PlaylistWideDetailsProps) {
	const { styles } = useThemedStyles(createStyles);

	return (
		<View style={styles.details}>
			<PlaylistWideTitle playlist={playlist} titleColor={titleColor} />
			{Boolean(playlist.description) && (
				<Text style={styles.description} numberOfLines={3}>
					{playlist.description}
				</Text>
			)}
			<PlaylistByline playlist={playlist} />
			<View style={styles.actions}>
				{playlist.tracks.length > 0 && playButton}
				<ShareLinkButton url={playlistLink(playlist.id)} title={playlist.name} />
			</View>
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		details: { flex: 1, minWidth: 0 },
		description: {
			fontSize: theme.typography.sizes.md,
			color: theme.colors.textSecondary,
			marginTop: theme.spacing.sm,
		},
		actions: {
			flexDirection: 'row',
			alignItems: 'center',
			gap: theme.spacing.md,
			marginTop: theme.spacing.lg,
		},
	});
	return styles;
}
