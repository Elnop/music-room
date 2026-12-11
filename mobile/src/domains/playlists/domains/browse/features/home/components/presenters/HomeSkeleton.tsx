import { View } from 'react-native';
import { PlaylistCardSkeleton, SkeletonList } from '@/shared/features/theme/components/Skeleton';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import { useContentColumn } from '@/shared/features/content-column/useContentColumn';
import { HomeSkeletonHeader } from '@/domains/playlists/domains/browse/features/home/components/presenters/HomeSkeletonHeader';
import {
	createGridStyles,
	createListStyles,
} from '@/domains/playlists/domains/browse/shared/features/playlist-grid/lib/listStyles';

export function HomeSkeleton() {
	const { styles: list } = useThemedStyles(createListStyles);
	const { styles: grid } = useThemedStyles(createGridStyles);
	const column = useContentColumn();

	return (
		<View style={list.container}>
			<SkeletonList
				count={4}
				row={PlaylistCardSkeleton}
				style={[list.list, grid.grid, column]}
				header={<HomeSkeletonHeader />}
			/>
		</View>
	);
}
