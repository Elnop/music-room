import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/features/query-keys/queryKeys';
import { setUser } from '@/domains/user/domains/profile/shared/features/profile/lib/sessionActions';
import { privacyApi } from '@/domains/user/domains/profile/shared/features/profile/lib/privacyApi';
import { profileApi } from '@/domains/user/domains/profile/shared/features/profile/lib/profileApi';
import type { UpdatePrivacyData } from '@/domains/user/domains/profile/shared/features/profile/types/privacyTypes';
import type { UpdateProfileData } from '@/domains/user/domains/profile/shared/features/profile/types/profileTypes';
import type { UpdateMusicPreferencesData } from '@/domains/user/domains/profile/shared/features/profile/types/musicPreferencesTypes';

export function useUpdateProfileMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: UpdateProfileData) => profileApi.updateProfile(data),
		onSuccess: async (updatedUser) => {
			await setUser(updatedUser);
			queryClient.setQueryData(queryKeys.profile.me(), updatedUser);
		},
	});
}

export function useUpdatePrivacyMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: UpdatePrivacyData) => privacyApi.updatePrivacySettings(data),
		onSuccess: (data) => {
			queryClient.setQueryData(queryKeys.profile.privacy(), data);
		},
	});
}

export function useUpdateMusicPreferencesMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: UpdateMusicPreferencesData) => privacyApi.updateMusicPreferences(data),
		onSuccess: (data) => {
			queryClient.setQueryData(queryKeys.profile.musicPreferences(), data);
			void queryClient.invalidateQueries({ queryKey: queryKeys.friends.recommendations() });
		},
	});
}
