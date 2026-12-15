import { ProfileBuildLabel } from '@/domains/user/domains/profile/features/profile-screen/components/presenters/ProfileBuildLabel';
import { ProfileHeader } from '@/domains/user/domains/profile/features/profile-screen/components/presenters/ProfileHeader';
import { ProfileInfoSection } from '@/domains/user/domains/profile/features/profile-screen/components/presenters/ProfileInfoSection';
import { ProfileMenuItems } from '@/domains/user/domains/profile/features/profile-screen/components/presenters/ProfileMenuItems';
import { ProfilePreferencesSection } from '@/domains/user/domains/profile/features/profile-screen/components/presenters/ProfilePreferencesSection';
import type {
	ProfileActions,
	ProfileContent,
} from '@/domains/user/domains/profile/features/profile-screen/types/profileScreenTypes';
import type { SessionUser } from '@/shared/features/backend/types/sessionTypes';

type ProfileNarrowSectionsProps = {
	user: SessionUser;
	content: ProfileContent;
	actions: ProfileActions;
};

export function ProfileNarrowSections({ user, content, actions }: ProfileNarrowSectionsProps) {
	return (
		<>
			<ProfileHeader user={user} stats={content.stats} />
			<ProfilePreferencesSection
				genres={content.genres}
				onModify={actions.onMusicPreferences}
				prominent={false}
			/>
			<ProfileInfoSection user={user} prominent={false} />
			<ProfileMenuItems actions={actions} />
			<ProfileBuildLabel label={content.buildLabel} />
		</>
	);
}
