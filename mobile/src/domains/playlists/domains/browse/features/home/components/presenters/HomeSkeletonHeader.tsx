import { StyleSheet, View } from 'react-native';
import { SkeletonBlock } from '@/shared/features/theme/components/Skeleton';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import { FriendCardSkeleton } from '@/domains/playlists/domains/browse/features/home/components/presenters/FriendCardSkeleton';
import { createGridStyles } from '@/domains/playlists/domains/browse/shared/features/playlist-grid/lib/listStyles';

export function HomeSkeletonHeader() {
	const { styles: grid } = useThemedStyles(createGridStyles);
	const { styles } = useThemedStyles(createStyles);

	return (
		<View style={styles.header}>
			<SkeletonBlock width={180} height={18} style={styles.title} />
			<View style={[grid.friendsSkeleton, styles.carousel]}>
				<FriendCardSkeleton />
				<FriendCardSkeleton />
				<FriendCardSkeleton />
			</View>
			<SkeletonBlock width={140} height={18} style={styles.title} />
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		header: {
			width: '100%',
		},
		title: {
			marginBottom: theme.spacing.md,
		},
		carousel: {
			paddingHorizontal: 0,
			marginBottom: theme.spacing.md * 2 + theme.spacing.sm,
		},
	});
	return styles;
}
