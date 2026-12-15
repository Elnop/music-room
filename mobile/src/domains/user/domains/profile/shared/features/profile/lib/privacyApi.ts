import { apiRequest } from '@/shared/features/backend/lib/apiRequest';
import type {
	ProfilePrivacy,
	UpdatePrivacyData,
} from '@/domains/user/domains/profile/shared/features/profile/types/privacyTypes';
import type { MusicGenre } from '@/shared/features/genres/genresTypes';
import type {
	MusicPreferences,
	UpdateMusicPreferencesData,
} from '@/domains/user/domains/profile/shared/features/profile/types/musicPreferencesTypes';

export const privacyApi = {
	getPrivacySettings(): Promise<ProfilePrivacy> {
		return apiRequest<ProfilePrivacy>('/api/profile/privacy');
	},

	updatePrivacySettings(data: UpdatePrivacyData): Promise<ProfilePrivacy> {
		return apiRequest<ProfilePrivacy>('/api/profile/privacy', {
			method: 'PUT',
			body: JSON.stringify(data),
		});
	},

	getMusicPreferences(): Promise<MusicPreferences> {
		return apiRequest<MusicPreferences>('/api/profile/music-preferences');
	},

	updateMusicPreferences(data: UpdateMusicPreferencesData): Promise<MusicPreferences> {
		return apiRequest<MusicPreferences>('/api/profile/music-preferences', {
			method: 'PUT',
			body: JSON.stringify(data),
		});
	},

	getAvailableGenres(): Promise<{ genres: MusicGenre[] }> {
		return apiRequest<{ genres: MusicGenre[] }>('/api/profile/music-preferences/genres');
	},
};
