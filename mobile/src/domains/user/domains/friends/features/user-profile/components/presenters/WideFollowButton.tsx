import { StyleSheet } from 'react-native';
import { Button } from '@/shared/features/theme/components/Button';
import { PixelIcon } from '@/shared/features/theme/components/PixelIcon';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import type { FollowStatus } from '@/domains/user/domains/friends/shared/features/friends-types/friendsTypes';
import type { ProfileFollow } from '@/domains/user/domains/friends/features/user-profile/userProfileTypes';
import CheckSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/check-solid.svg';
import UserPlusSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/user-plus-solid.svg';

type WideFollowButtonProps = {
	status: FollowStatus;
	follow: ProfileFollow;
};

export function WideFollowButton({ status, follow }: WideFollowButtonProps) {
	const { theme, styles } = useThemedStyles(createStyles);

	return (
		<Button
			variant={status.isFollowing ? 'secondary' : 'primary'}
			onPress={follow.onToggle}
			loading={follow.isLoading}
			style={styles.action}
			accessibilityLabel={status.isFollowing ? 'Ne plus suivre' : 'Suivre'}
			icon={
				<PixelIcon
					icon={status.isFollowing ? CheckSolid : UserPlusSolid}
					size={18}
					color={status.isFollowing ? theme.colors.text : theme.colors.onColor}
				/>
			}
			title={status.isFollowing ? 'Abonné' : 'Suivre'}
		/>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		action: {
			height: theme.controls.iconButtonXl,
			paddingHorizontal: theme.spacing.md,
		},
	});
	return styles;
}
