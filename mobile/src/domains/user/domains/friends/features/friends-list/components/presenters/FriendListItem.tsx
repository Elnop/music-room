import { StyleSheet, View } from 'react-native';
import type { ViewStyle } from 'react-native';
import { pixelFrame } from '@/shared/features/theme/lib/pixelFrame';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import type { FriendCell } from '@/domains/user/domains/friends/features/friends-list/friendsListTypes';
import { FriendCard } from '@/domains/user/domains/friends/features/friends-list/components/presenters/FriendCard';
import { FriendItemRow } from '@/domains/user/domains/friends/features/friends-list/components/presenters/FriendItemRow';
import type { UserSummary } from '@/shared/features/user-summary/userSummaryTypes';

type FriendListItemProps = {
	friend: UserSummary;
	cell: FriendCell;
};

export function FriendListItem({ friend, cell }: FriendListItemProps) {
	const { styles } = useThemedStyles(createStyles);

	if (cell.columns === 1) {
		return <FriendItemRow friend={friend} control={cell.control} onPress={cell.onSelectUser} />;
	}
	return (
		<View style={[styles.gridCell, cellFlexStyle(cell.columns)]}>
			<FriendCard friend={friend} control={cell.control} onPress={cell.onSelectUser} />
		</View>
	);
}

function cellFlexStyle(columns: number): ViewStyle {
	return { flex: 1 / columns };
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		gridCell: {
			...pixelFrame(theme),
			backgroundColor: theme.colors.surface,
			marginBottom: theme.spacing.sm,
		},
	});
	return styles;
}
