import { jest } from '@jest/globals';
import type * as Real from '@/domains/user/domains/profile/shared/features/profile/lib/profileApi';

export const profileApi = {
	updateProfile: jest.fn<typeof Real.profileApi.updateProfile>(),
	uploadAvatar: jest.fn<typeof Real.profileApi.uploadAvatar>(),
	removeAvatar: jest.fn<typeof Real.profileApi.removeAvatar>(),
	getOwnProfile: jest.fn<typeof Real.profileApi.getOwnProfile>(),
	getMyStats: jest.fn<typeof Real.profileApi.getMyStats>(),
} satisfies typeof Real.profileApi;
