import { WideProfileHeader } from '@/domains/user/shared/features/wide-profile-header/components/WideProfileHeader';
import type { WideProfileIdentity } from '@/domains/user/shared/features/wide-profile-header/wideProfileHeaderTypes';
import { ProfileWideActions } from '@/domains/user/domains/profile/features/profile-screen/components/presenters/ProfileWideActions';
import type { ProfileActions } from '@/domains/user/domains/profile/features/profile-screen/types/profileScreenTypes';
import type { UserProfile } from '@/shared/features/users/userTypes';
import type { UserStats } from '@/domains/user/domains/profile/features/profile-screen/types/profileTypes';

type ProfileWideHeaderProps = {
	user: UserProfile;
	stats?: UserStats | null | undefined;
	actions: ProfileActions;
};

export function ProfileWideHeader({ user, stats, actions }: ProfileWideHeaderProps) {
	return (
		<WideProfileHeader
			identity={profileIdentity(user, stats)}
			actions={<ProfileWideActions actions={actions} />}
		/>
	);
}

function profileIdentity(user: UserProfile, stats?: UserStats | null): WideProfileIdentity {
	return {
		kind: 'Mon profil',
		name: user.displayName || user.username,
		username: user.username,
		avatarUrl: user.avatarUrl,
		bio: user.bio,
		followersCount: stats?.followersCount ?? 0,
		followingCount: stats?.followingCount ?? 0,
	};
}
