import { StyleSheet, View } from 'react-native';
import type { GenreSelection } from '@/domains/user/domains/profile/features/music-preferences/musicPreferencesTypes';
import { TagChip } from '@/shared/features/theme/components/TagChip';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { GENRE_INFO, MUSIC_GENRES } from '@/shared/features/genres/configs/genresConfig';

type GenreGridProps = {
	selection: GenreSelection;
	isMaxReached: boolean;
};

export function GenreGrid({ selection, isMaxReached }: GenreGridProps) {
	const { styles } = useThemedStyles(createStyles);

	return (
		<View style={styles.genresGrid}>
			{MUSIC_GENRES.map((genre) => {
				const isSelected = selection.selectedGenres.includes(genre);

				return (
					<TagChip
						key={genre}
						{...GENRE_INFO[genre]}
						selected={isSelected}
						disabled={!isSelected && isMaxReached}
						onPress={() => selection.onGenreToggle(genre)}
					/>
				);
			})}
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		genresGrid: {
			flexDirection: 'row',
			flexWrap: 'wrap',
			gap: theme.spacing.sm,
		},
	});
	return styles;
}
