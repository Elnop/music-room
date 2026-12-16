import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import type { ViewStyle } from 'react-native';
import { ProfileNarrowSections } from '@/domains/user/domains/profile/features/profile-screen/components/presenters/ProfileNarrowSections';
import { ProfileUnavailable } from '@/domains/user/domains/profile/features/profile-screen/components/presenters/ProfileUnavailable';
import { ProfileWideSections } from '@/domains/user/domains/profile/features/profile-screen/components/presenters/ProfileWideSections';
import type {
	ProfileActions,
	ProfileContent,
	ProfileRefresh,
} from '@/domains/user/domains/profile/features/profile-screen/types/profileScreenTypes';
import { useBreakpoint } from '@/shared/features/theme/hooks/useBreakpoint';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import type { SessionUser } from '@/shared/features/backend/types/sessionTypes';

type ProfileViewProps = {
	bottomPadding: number;
	user: SessionUser | null;
	content: ProfileContent;
	refresh: ProfileRefresh;
	actions: ProfileActions;
};

export function ProfileView({ bottomPadding, user, content, refresh, actions }: ProfileViewProps) {
	const { styles, theme } = useThemedStyles(createStyles);
	const { isWide } = useBreakpoint();

	if (!user) return <ProfileUnavailable />;

	const sections = { user, content, actions };

	return (
		<View style={styles.screenWrapper}>
			<ScrollView
				style={styles.profileScroll}
				contentContainerStyle={[styles.contentContainer, bottomPaddingStyle(bottomPadding)]}
				refreshControl={
					<RefreshControl
						refreshing={refresh.isRefreshing}
						onRefresh={refresh.onRefresh}
						tintColor={theme.colors.primary}
					/>
				}
			>
				{isWide ? <ProfileWideSections {...sections} /> : <ProfileNarrowSections {...sections} />}
			</ScrollView>
		</View>
	);
}

function bottomPaddingStyle(bottomPadding: number): ViewStyle {
	return { paddingBottom: bottomPadding };
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		screenWrapper: {
			flex: 1,
			backgroundColor: theme.colors.background,
		},
		profileScroll: {
			flex: 1,
		},
		contentContainer: {
			paddingBottom: theme.spacing.xl,
		},
	});
	return styles;
}
