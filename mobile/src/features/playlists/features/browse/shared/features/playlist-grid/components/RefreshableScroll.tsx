import React from 'react';
import { ScrollView } from 'react-native';
import { useContentColumn } from '@/shared/features/content-column/useContentColumn';
import { ThemedRefreshControl } from '@/shared/features/refresh-control/ThemedRefreshControl';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import { createListStyles } from '@/features/playlists/features/browse/shared/features/playlist-grid/lib/listStyles';
import { bottomPaddingStyle } from '@/features/playlists/features/browse/shared/features/playlist-grid/lib/sizedStyles';

type RefreshableScrollProps = {
	isRefreshing: boolean;
	onRefresh: () => void;
	bottomPadding: number;
	children: React.ReactNode;
};

export function RefreshableScroll({
	isRefreshing,
	onRefresh,
	bottomPadding,
	children,
}: RefreshableScrollProps) {
	const { styles, theme } = useThemedStyles(createListStyles);
	const column = useContentColumn();

	return (
		<ScrollView
			style={styles.container}
			contentContainerStyle={[styles.list, bottomPaddingStyle(bottomPadding), column]}
			refreshControl={
				<ThemedRefreshControl
					refreshing={isRefreshing}
					onRefresh={onRefresh}
					color={theme.colors.primary}
				/>
			}
			showsVerticalScrollIndicator={false}
		>
			{children}
		</ScrollView>
	);
}
