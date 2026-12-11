import { StyleSheet } from 'react-native';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { Text } from '@/shared/features/theme/components/Text';
import type { FilteredProfile } from '@/domains/user/domains/friends/shared/features/friends-types/friendsTypes';
import { HiddenFieldNote } from '@/domains/user/domains/friends/features/user-profile/components/presenters/HiddenFieldNote';

type UserProfileBioProps = {
	profile: FilteredProfile;
	isFriend: boolean;
};

export function UserProfileBio({ profile, isFriend }: UserProfileBioProps) {
	const { styles } = useThemedStyles(createStyles);

	if (profile.bio === undefined) {
		return <HiddenFieldNote label={isFriend ? 'Bio privée' : 'Visible uniquement par ses amis'} />;
	}
	if (!profile.bio) return null;
	return <Text style={styles.bio}>{profile.bio}</Text>;
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		bio: {
			fontSize: theme.typography.sizes.md,
			color: theme.colors.text,
			marginTop: theme.spacing.sm,
			lineHeight: theme.typography.lineHeights.sm,
		},
	});
	return styles;
}
