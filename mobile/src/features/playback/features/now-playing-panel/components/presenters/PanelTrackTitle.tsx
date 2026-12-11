import { StyleSheet, View } from 'react-native';
import { Text } from '@/shared/features/theme/components/Text';
import { ArtistLine } from '@/shared/features/theme/components/ArtistLine';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import { displayText } from '@/shared/features/theme/lib/pixelFrame';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import type { NowPlayingTrack } from '@/features/playback/shared/features/player/types/playerTypes';

type PanelTrackTitleProps = {
	track: NowPlayingTrack;
};

export function PanelTrackTitle({ track }: PanelTrackTitleProps) {
	const { styles } = useThemedStyles(createStyles);

	return (
		<View style={styles.titleBlock}>
			<Text style={styles.title} numberOfLines={2}>
				{track.title}
			</Text>
			<ArtistLine artist={track.artist} size="regular" />
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		titleBlock: { gap: theme.spacing.xs },
		title: {
			...displayText(theme, theme.typography.sizes.xxl),
			color: theme.colors.text,
		},
	});
	return styles;
}
