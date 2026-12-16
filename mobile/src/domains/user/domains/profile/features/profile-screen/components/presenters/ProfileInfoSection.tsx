import { ProfileSection } from '@/domains/user/shared/features/profile-section/ProfileSection';
import { ProfileInfoRows } from '@/domains/user/shared/features/profile-info-rows/ProfileInfoRows';
import { memberSinceLabel } from '@/domains/user/shared/features/member-since/memberSinceLabel';
import type { SessionUser } from '@/shared/features/backend/types/sessionTypes';

type ProfileInfoSectionProps = {
	user: SessionUser;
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
