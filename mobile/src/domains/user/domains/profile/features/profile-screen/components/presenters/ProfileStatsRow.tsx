import { StyleSheet, View } from 'react-native';
import { ProfileStat } from '@/domains/user/shared/features/profile-stat/ProfileStat';
import type { UserStats } from '@/domains/user/domains/profile/features/profile-screen/types/profileTypes';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';

type ProfileStatsRowProps = {
	stats?: UserStats | null | undefined;
};

export function ProfileStatsRow({ stats }: ProfileStatsRowProps) {
	const { styles } = useThemedStyles(createStyles);

	return (
		<View style={styles.statsRow}>
			<ProfileStat value={stats?.followersCount ?? 0} label="Abonnés" variant="own" />
			<View style={styles.statDivider} />
			<ProfileStat value={stats?.followingCount ?? 0} label="Abonnements" variant="own" />
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		statsRow: {
			flexDirection: 'row',
			alignItems: 'center',
			marginTop: theme.spacing.lg,
			backgroundColor: theme.colors.surface,
			paddingVertical: theme.spacing.md,
			paddingHorizontal: theme.spacing.xl,
		},
		statDivider: {
			width: theme.borders.hairline,
			height: theme.controls.statDivider,
			backgroundColor: theme.colors.border,
		},
	});
	return styles;
}
