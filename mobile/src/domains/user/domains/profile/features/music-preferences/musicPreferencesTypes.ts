import type { MusicGenre } from '@/shared/features/genres/genresTypes';

export type GenreSelection = {
	selectedGenres: MusicGenre[];
	onGenreToggle: (genre: MusicGenre) => void;
};

export type PreferencesSave = {
	isSaving: boolean;
	hasChanges: boolean;
	onSave: () => void;
};
