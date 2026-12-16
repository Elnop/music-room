import { StyleSheet, View } from 'react-native';
import { FormError } from '@/shared/features/theme/components/FormError';
import { TagChip } from '@/shared/features/theme/components/TagChip';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import { GENRE_INFO, MUSIC_GENRES } from '@/shared/features/genres/configs/genresConfig';
import type { MusicGenre } from '@/shared/features/genres/genresTypes';
import { EVENT_LIMITS } from '@/domains/events/features/event-form/eventFormConfig';
import { FieldLabel } from '@/domains/events/features/event-form/components/presenters/FieldLabel';

type GenreSelectorProps = {
	selected: MusicGenre[];
	onToggle: (genre: MusicGenre) => void;
	error?: string | undefined;
};

export function GenreSelector({ selected, onToggle, error }: GenreSelectorProps) {
	const { styles } = useThemedStyles(createStyles);
	const full = selected.length >= EVENT_LIMITS.GENRES_MAX;

	return (
		<View>
			<FieldLabel label={`Genres (${selected.length}/${EVENT_LIMITS.GENRES_MAX})`} />
			<View style={styles.chips}>
				{MUSIC_GENRES.map((genre) => {
					const isSelected = selected.includes(genre);
					return (
						<TagChip
							key={genre}
							{...GENRE_INFO[genre]}
							size="sm"
							selected={isSelected}
							disabled={full && !isSelected}
							onPress={() => onToggle(genre)}
						/>
					);
				})}
			</View>
			{error && <FormError message={error} />}
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		chips: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
	});
	return styles;
}
