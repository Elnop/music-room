import type { MusicGenre } from '@/shared/features/users/userTypes';

export type GenreSelection = {
	selectedGenres: MusicGenre[];
	onGenreToggle: (genre: MusicGenre) => void;
};

export type PreferencesSave = {
	isSaving: boolean;
	hasChanges: boolean;
	onSave: () => void;
};
