import type { MusicGenre } from '@/shared/features/genres/genresTypes';

export type MusicPreferences = {
	userId: string;
	genres: MusicGenre[];
	updatedAt: string;
};

export type UpdateMusicPreferencesData = {
	genres: MusicGenre[];
};
