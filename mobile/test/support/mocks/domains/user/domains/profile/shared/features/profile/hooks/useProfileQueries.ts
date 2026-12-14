import { jest } from '@jest/globals';
import type * as Real from '@/domains/user/domains/profile/shared/features/profile/hooks/useProfileQueries';

export const useProfilePrivacy = jest.fn<typeof Real.useProfilePrivacy>();

export const useUserMusicPreferences = jest.fn<typeof Real.useUserMusicPreferences>();

export const useUserStats = jest.fn<typeof Real.useUserStats>();
