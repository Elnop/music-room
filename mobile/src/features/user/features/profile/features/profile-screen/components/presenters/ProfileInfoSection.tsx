import { ProfileSection } from '@/features/user/shared/features/profile-section/ProfileSection';
import { ProfileInfoRows } from '@/features/user/shared/features/profile-info-rows/ProfileInfoRows';
import { memberSinceLabel } from '@/features/user/shared/features/member-since/memberSinceLabel';
import type { UserProfile } from '@/shared/features/users/userTypes';

type ProfileInfoSectionProps = {
	user: UserProfile;
	prominent?: boolean;
};

export function ProfileInfoSection({ user, prominent }: ProfileInfoSectionProps) {
	return (
		<ProfileSection title="Information" prominent={prominent}>
			<ProfileInfoRows
				rows={[
					{ label: 'Email', value: user.email },
					{ label: "Nom d'utilisateur", value: `@${user.username}` },
					{ label: 'Membre depuis', value: memberSinceLabel(user.createdAt) },
				]}
			/>
		</ProfileSection>
	);
}
