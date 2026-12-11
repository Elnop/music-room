import { StyleSheet } from 'react-native';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { Text } from '@/shared/features/theme/components/Text';
import type { MusicGenre } from '@/domains/user/domains/friends/shared/features/friends-types/friendsTypes';
import { HiddenFieldNote } from '@/domains/user/domains/friends/features/user-profile/components/presenters/HiddenFieldNote';
import { UserProfileGenreChips } from '@/domains/user/domains/friends/features/user-profile/components/presenters/UserProfileGenreChips';

type UserProfileGenresProps = {
	genres: MusicGenre[] | undefined;
	isFriend: boolean;
};

export function UserProfileGenres({ genres, isFriend }: UserProfileGenresProps) {
	const { styles } = useThemedStyles(createStyles);

	if (genres === undefined) {
		return <HiddenFieldNote label={isFriend ? 'Privées' : 'Visibles uniquement par ses amis'} />;
	}
	if (genres.length === 0) return <Text style={styles.empty}>Aucun genre choisi</Text>;
	return <UserProfileGenreChips genres={genres} />;
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		empty: { fontSize: theme.typography.sizes.md, color: theme.colors.textSecondary },
	});
	return styles;
}
