import type { FollowStatus } from '@/domains/user/domains/friends/shared/features/friends-types/friendsTypes';
import { FollowsYouBadge } from '@/domains/user/domains/friends/features/user-profile/components/presenters/FollowsYouBadge';
import { OnlineStatusBadge } from '@/domains/user/domains/friends/features/user-profile/components/presenters/OnlineStatusBadge';

type UserProfileBadgesProps = {
	followStatus: FollowStatus | null;
	canControlMusic: boolean;
	hasDevicesOnline: boolean;
};

export function UserProfileBadges({
	followStatus,
	canControlMusic,
	hasDevicesOnline,
}: UserProfileBadgesProps) {
	return (
		<>
			{followStatus?.isFriend && canControlMusic && <OnlineStatusBadge online={hasDevicesOnline} />}
			{followStatus?.isFollowedBy && <FollowsYouBadge />}
		</>
	);
}
