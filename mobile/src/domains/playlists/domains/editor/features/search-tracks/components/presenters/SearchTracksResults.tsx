import React from 'react';
import { FlatList, StyleSheet } from 'react-native';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { useSwipeListClose } from '@/shared/features/theme/hooks/useSwipeListClose';
import { useTheme } from '@/shared/features/theme/hooks/useTheme';
import type { SearchTracks } from '@/domains/playlists/domains/editor/features/search-tracks/searchTracksTypes';
import { AddableTrackRow } from '@/domains/playlists/domains/editor/features/search-tracks/components/presenters/AddableTrackRow';
import { SearchTracksEmpty } from '@/domains/playlists/domains/editor/features/search-tracks/components/presenters/SearchTracksEmpty';

type SearchTracksResultsProps = {
	screen: SearchTracks;
	bottomPadding: number;
};

const MemoizedTrackRow = React.memo(AddableTrackRow);

export function SearchTracksResults({ screen, bottomPadding }: SearchTracksResultsProps) {
	const { theme } = useTheme();
	const styles = React.useMemo(() => createStyles(theme, bottomPadding), [theme, bottomPadding]);
	const typed = screen.search.text.trim() !== '';

	return (
		<FlatList
			{...useSwipeListClose()}
			data={screen.results}
			keyExtractor={(item) => item.id.toString()}
			renderItem={({ item }) => renderTrackRow(screen, item)}
			contentContainerStyle={styles.list}
			showsVerticalScrollIndicator={false}
			ListEmptyComponent={
				typed && screen.isLoading ? undefined : <SearchTracksEmpty typed={typed} />
			}
		/>
	);
}

function renderTrackRow(screen: SearchTracks, item: SearchTracks['results'][number]) {
	return (
		<MemoizedTrackRow
			track={item}
			isAdded={screen.isAdded(item)}
			onAdd={screen.add}
			onAddToQueue={screen.addToQueue}
			onShowActions={screen.showActions}
		/>
	);
}

function createStyles(theme: Theme, bottomPadding: number) {
	const styles = StyleSheet.create({
		list: {
			flexGrow: 1,
			paddingTop: theme.spacing.sm,
			paddingBottom: bottomPadding,
		},
	});
	return styles;
}
