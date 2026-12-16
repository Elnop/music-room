import { StyleSheet, View } from 'react-native';
import { ProfileIdentity } from '@/domains/user/domains/profile/features/profile-screen/components/presenters/ProfileIdentity';
import { ProfileStatsRow } from '@/domains/user/domains/profile/features/profile-screen/components/presenters/ProfileStatsRow';
import { Avatar } from '@/shared/features/theme/components/Avatar';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import type { SessionUser } from '@/shared/features/backend/types/sessionTypes';
import type { UserStats } from '@/domains/user/domains/profile/features/profile-screen/types/profileTypes';

type ProfileHeaderProps = {
	user: SessionUser;
	stats?: UserStats | null | undefined;
};

export function ProfileHeader({ user, stats }: ProfileHeaderProps) {
	const { styles } = useThemedStyles(createStyles);

	return (
		<View style={styles.heroContent}>
			<Avatar size="lg" name={user.displayName || user.username} uri={user.avatarUrl} />
			<ProfileIdentity user={user} />
			<ProfileStatsRow stats={stats} />
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		heroContent: {
			alignItems: 'center',
			paddingHorizontal: theme.spacing.lg,
			paddingTop: theme.spacing.lg,
			paddingBottom: theme.spacing.xl,
		},
	});
	return styles;
}
