import { StyleSheet, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { GenreChip } from '@/shared/features/theme/components/GenreChip';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import type { MusicGenre } from '@/domains/user/domains/friends/shared/features/friends-types/friendsTypes';

type UserProfileGenreChipsProps = {
	genres: MusicGenre[];
	style?: StyleProp<ViewStyle>;
};

export function UserProfileGenreChips({ genres, style }: UserProfileGenreChipsProps) {
	const { styles } = useThemedStyles(createStyles);

	return (
		<View style={[styles.genres, style]}>
			{genres.map((genre) => (
				<GenreChip key={genre} genre={genre} selected size="sm" />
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
