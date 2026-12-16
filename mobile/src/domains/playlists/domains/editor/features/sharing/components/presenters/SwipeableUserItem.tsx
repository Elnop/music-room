import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SwipeRow } from '@/shared/features/theme/components/SwipeRow';
import { useTheme } from '@/shared/features/theme/hooks/useTheme';
import { useSeparatorColor } from '@/shared/features/theme/hooks/useSeparatorColor';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { SwipeActionSlot } from '@/shared/features/theme/components/SwipeActionSlot';
import type { SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import type { SharedValue } from 'react-native-reanimated';
import { Avatar } from '@/shared/features/theme/components/Avatar';
import { UserIdentity } from '@/domains/playlists/domains/editor/features/sharing/components/presenters/UserIdentity';
import { UserRemoveAction } from '@/domains/playlists/domains/editor/features/sharing/components/presenters/UserRemoveAction';
import { UserRoleBadge } from '@/domains/playlists/domains/editor/features/sharing/components/presenters/UserRoleBadge';

const SWIPE_PROPS = { overshootRight: false, friction: 2 };

type SwipeableUserItemProps = {
	user: {
		id: string;
		username: string;
		display_name?: string | null | undefined;
		avatar_url?: string | null | undefined;
	};
	role: 'collaborator' | 'viewer';
	onRemove: (userId: string) => Promise<void>;
};

function renderRemoveAction(onRemove: () => void) {
	return (_progress: SharedValue<number>, translation: SharedValue<number>) => (
		<SwipeActionSlot side="right" translation={translation}>
			<UserRemoveAction onRemove={onRemove} />
		</SwipeActionSlot>
	);
}

export function SwipeableUserItem({ user, role, onRemove }: SwipeableUserItemProps) {
	const { theme } = useTheme();
	const swipeableRef = React.useRef<SwipeableMethods>(null);
	const separator = useSeparatorColor();
	const styles = React.useMemo(() => createStyles(theme, separator), [theme, separator]);

	return (
		<SwipeRow
			key={user.id}
			swipeableRef={swipeableRef}
			renderRightActions={renderRemoveAction(() => onRemove(user.id))}
			{...SWIPE_PROPS}
		>
			<View style={styles.userContainer}>
				<Avatar
					uri={user.avatar_url || undefined}
					size="md"
					name={user.username}
					style={styles.avatar}
				/>
				<UserIdentity username={user.username} displayName={user.display_name} />
				<UserRoleBadge role={role} />
			</View>
		</SwipeRow>
	);
}

function createStyles(theme: Theme, separator: string) {
	const styles = StyleSheet.create({
		userContainer: {
			flexDirection: 'row',
			alignItems: 'center',
			padding: theme.spacing.smd,
			backgroundColor: theme.colors.surface,
			borderBottomWidth: theme.borders.hairline,
			borderBottomColor: separator,
		},
		avatar: {
			marginRight: theme.spacing.smd,
		},
	});
	return styles;
}
