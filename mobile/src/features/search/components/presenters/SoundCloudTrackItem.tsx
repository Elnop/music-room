import { View, StyleSheet } from 'react-native';
import { useContextMenu } from '@/shared/features/theme/hooks/useContextMenu';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import { Pressable } from '@/shared/features/theme/components/Pressable';
import { QueueSwipe } from '@/shared/features/theme/components/QueueSwipe';
import { Artwork } from '@/shared/features/theme/components/Artwork';
import { TrackActionsButton } from '@/shared/features/theme/components/TrackActionsButton';
import { formatDuration } from '@/shared/features/formatting/formatDuration';
import { pixelRow } from '@/shared/features/theme/lib/pixelFrame';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import type { SoundCloudTrack } from '@/shared/features/tracks/types/soundcloudTypes';
import { Text } from '@/shared/features/theme/components/Text';
import { SoundCloudTrackInfo } from '@/features/search/components/presenters/SoundCloudTrackInfo';
import type { SearchTrackHandlers } from '@/features/search/searchTypes';

type SoundCloudTrackItemProps = SearchTrackHandlers & {
	track: SoundCloudTrack;
};

export function SoundCloudTrackItem({ track, ...handlers }: SoundCloudTrackItemProps) {
	const { styles } = useThemedStyles(createStyles);
	const contextMenu = useContextMenu(() => handlers.onShowActions(track));

	return (
		<QueueSwipe onAddToQueue={() => handlers.onAddToQueue(track)}>
			<View style={styles.container} {...contextMenu}>
				<Pressable
					style={styles.pressable}
					onPress={() => handlers.onPlay(track)}
					onLongPress={() => handlers.onShowActions(track)}
					accessibilityRole="button"
					accessibilityLabel={`Écouter ${track.title} par ${track.user.username}`}
				>
					<Artwork uri={track.artwork_url || track.user.avatar_url} size={48} />
					<SoundCloudTrackInfo track={track} />
					<Text style={styles.duration}>{formatDuration(track.duration)}</Text>
				</Pressable>
				<TrackActionsButton onPress={(anchor) => handlers.onShowActions(track, anchor)} />
			</View>
		</QueueSwipe>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		container: pixelRow(theme),
		pressable: {
			flex: 1,
			flexDirection: 'row',
			alignItems: 'center',
			gap: theme.spacing.md,
		},
		duration: {
			flexShrink: 0,
			fontSize: theme.typography.sizes.sm,
			color: theme.colors.textSecondary,
			marginRight: theme.spacing.sm,
		},
	});
	return styles;
}
