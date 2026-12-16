import { StyleSheet, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { GENRE_INFO } from '@/shared/features/genres/configs/genresConfig';
import { TagChip } from '@/shared/features/theme/components/TagChip';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import type { MusicGenre } from '@/shared/features/genres/genresTypes';

type UserProfileGenreChipsProps = {
	genres: MusicGenre[];
	style?: StyleProp<ViewStyle>;
};

export function UserProfileGenreChips({ genres, style }: UserProfileGenreChipsProps) {
	const { styles } = useThemedStyles(createStyles);

	return (
		<View style={[styles.genres, style]}>
			{genres.map((genre) => (
				<TagChip key={genre} {...GENRE_INFO[genre]} selected size="sm" />
			))}
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		genres: {
			flexDirection: 'row',
			flexWrap: 'wrap',
			gap: theme.spacing.xs,
		},
	});
	return styles;
}
