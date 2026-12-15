import { useBottomPadding } from '@/shared/features/theme/hooks/useBottomPadding';
import { useScreenTitle } from '@/shared/features/screen-title/useScreenTitle';
import type { FriendPlaylistSummary } from '@/domains/user/domains/friends/shared/features/follows/friendsTypes';
import type { ProfileListening } from '@/domains/user/domains/friends/features/user-profile/userProfileTypes';
import {
	useFollowStatus,
	useUserProfile,
	useUserPublicPlaylists,
} from '@/domains/user/domains/friends/features/user-profile/hooks/useUserProfileQueries';
import { useProfileFollow } from '@/domains/user/domains/friends/features/user-profile/hooks/useProfileFollow';
import { useControlErrorToast } from '@/domains/user/domains/friends/features/user-profile/hooks/useControlErrorToast';

const NO_PLAYLISTS: FriendPlaylistSummary[] = [];

export function useUserProfileScreen(userId: string, listening: ProfileListening) {
	const { data: profile, isLoading: isProfileLoading, error } = useUserProfile(userId);
	const { data: followStatus, isLoading: isStatusLoading } = useFollowStatus(userId);
	useScreenTitle(profile ? profile.displayName || profile.username : undefined);
	useControlErrorToast(listening.controlError);

	return {
		userId,
		profile: profile ?? null,
		playlists: useUserPublicPlaylists(userId).data ?? NO_PLAYLISTS,
		isLoading: isProfileLoading || isStatusLoading,
		error: error ? 'Impossible de charger le profil' : null,
		follow: useProfileFollow(userId, followStatus ?? null),
		listening: listening,
		bottomPadding: useBottomPadding(),
	};
}
