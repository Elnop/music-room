import { StyleSheet } from 'react-native';
import { Pressable } from '@/shared/features/theme/components/Pressable';
import { Artwork } from '@/shared/features/theme/components/Artwork';
import { Text } from '@/shared/features/theme/components/Text';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import { formatDuration } from '@/shared/features/formatting/formatDuration';
import { TrackPlayingIndicator } from '@/shared/features/theme/components/TrackPlayingIndicator';
import { TrackRowInfo } from '@/shared/features/theme/components/TrackRowInfo';
import type { QueueItem } from '@/features/playback/shared/features/player/types/queueTypes';
import type { QueueRowActions } from '@/features/playback/features/queue-modal/queueModalTypes';
import type { Theme } from '@/shared/features/theme/types/themeTypes';

type QueueRowMainProps = {
	item: QueueItem;
	isCurrent: boolean;
	actions: QueueRowActions;
};

export function QueueRowMain({ item, isCurrent, actions }: QueueRowMainProps) {
	const { styles } = useThemedStyles(createStyles);
	const { track } = item;

	return (
		<Pressable
			onPress={() => actions.onPlay(item.id)}
			onLongPress={() => actions.onShowActions(item)}
			style={styles.rowMain}
			accessibilityRole="button"
			accessibilityLabel={`Lire ${track.title}`}
			accessibilityState={{ selected: isCurrent }}
			testID={`queue-item-${item.id}`}
		>
			<Artwork uri={track.albumArt} size={42} />
			<TrackRowInfo track={track} state={{ isCurrent }} />
			<TrackPlayingIndicator state={{ isCurrent }} />
			<Text style={styles.duration}>{formatDuration(track.durationMs)}</Text>
		</Pressable>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		rowMain: {
			flex: 1,
			flexDirection: 'row',
			alignItems: 'center',
			gap: theme.spacing.md,
		},
		duration: {
			fontSize: theme.typography.sizes.smd,
			color: theme.colors.textSecondary,
		},
	});
	return styles;
}
