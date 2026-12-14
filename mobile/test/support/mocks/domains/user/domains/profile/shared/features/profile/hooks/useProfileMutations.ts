import { jest } from '@jest/globals';
import type * as Real from '@/domains/user/domains/profile/shared/features/profile/hooks/useProfileMutations';

export const useUpdateProfileMutation = jest.fn<typeof Real.useUpdateProfileMutation>();

export const useUpdatePrivacyMutation = jest.fn<typeof Real.useUpdatePrivacyMutation>();

export const useUpdateMusicPreferencesMutation =
	jest.fn<typeof Real.useUpdateMusicPreferencesMutation>();
