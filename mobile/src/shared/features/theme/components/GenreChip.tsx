import { GenreChipBody } from '@/shared/features/theme/components/GenreChipBody';
import { Pressable } from '@/shared/features/theme/components/Pressable';
import { GENRE_INFO } from '@/shared/features/theme/configs/genresConfig';
import type { GenreChipSize } from '@/shared/features/theme/types/genreChipTypes';
import type { MusicGenre } from '@/shared/features/users/userTypes';

type GenreChipProps = {
	genre: MusicGenre;
	selected?: boolean;
	disabled?: boolean;
	onPress?: () => void;
	size?: GenreChipSize;
};

export function GenreChip({
	genre,
	selected = false,
	disabled = false,
	onPress,
	size = 'md',
}: GenreChipProps) {
	const body = <GenreChipBody genre={genre} selected={selected} disabled={disabled} size={size} />;

	if (onPress && !disabled) {
		return (
			<Pressable
				onPress={onPress}
				accessibilityRole="button"
				accessibilityLabel={GENRE_INFO[genre].label}
			>
				{body}
			</Pressable>
		);
	}

	return body;
}
