import { apiRequest } from '@/shared/features/backend/lib/apiRequest';
import { jpegFormData } from '@/shared/features/backend/lib/jpegFormData';
import type { SessionUser } from '@/shared/features/backend/types/sessionTypes';
import type {
	AvatarResponse,
	UpdateProfileData,
} from '@/domains/user/domains/profile/shared/features/profile/types/profileTypes';

export const profileApi = {
	updateProfile(data: UpdateProfileData): Promise<SessionUser> {
		return apiRequest<SessionUser>('/api/profile', {
			method: 'PATCH',
			body: JSON.stringify(data),
		});
	},

	async uploadAvatar(uri: string): Promise<AvatarResponse> {
		return apiRequest<AvatarResponse>('/api/profile/avatar', {
			method: 'PUT',
			body: await jpegFormData('avatar', uri, 'avatar.jpg'),
		});
	},

	removeAvatar(): Promise<AvatarResponse> {
		return apiRequest<AvatarResponse>('/api/profile/avatar', { method: 'DELETE' });
	},

	getOwnProfile(): Promise<SessionUser> {
		return apiRequest<SessionUser>('/api/profile');
	},

	getMyStats(): Promise<{ followersCount: number; followingCount: number }> {
		return apiRequest<{ followersCount: number; followingCount: number }>('/api/friends/stats/me');
	},
};
