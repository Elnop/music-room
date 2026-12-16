import { jest } from '@jest/globals';
import type * as Real from '@/domains/user/domains/profile/shared/features/profile/lib/privacyApi';

export const privacyApi = {
	getPrivacySettings: jest.fn<typeof Real.privacyApi.getPrivacySettings>(),
	updatePrivacySettings: jest.fn<typeof Real.privacyApi.updatePrivacySettings>(),
	getMusicPreferences: jest.fn<typeof Real.privacyApi.getMusicPreferences>(),
	updateMusicPreferences: jest.fn<typeof Real.privacyApi.updateMusicPreferences>(),
	getAvailableGenres: jest.fn<typeof Real.privacyApi.getAvailableGenres>(),
} satisfies typeof Real.privacyApi;
