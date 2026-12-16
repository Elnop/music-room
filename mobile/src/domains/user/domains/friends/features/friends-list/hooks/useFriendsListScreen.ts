import { useBottomPadding } from '@/shared/features/theme/hooks/useBottomPadding';
import { useDebouncedUserSearch } from '@/domains/user/domains/friends/features/friends-list/hooks/useDebouncedUserSearch';
import { useFriendControl } from '@/domains/user/domains/friends/features/friends-list/hooks/useFriendControl';
import { useFriendsListState } from '@/domains/user/domains/friends/features/friends-list/hooks/useFriendsListState';
import { useFriendsTabs } from '@/domains/user/domains/friends/features/friends-list/hooks/useFriendsTabs';

export function useFriendsListScreen(onNavigateToProfile: (userId: string) => void) {
	const { control, refetchPermissions } = useFriendControl();
	const { friendsList, hasLoadedFriends } = useFriendsListState(refetchPermissions);
	const tabs = useFriendsTabs(friendsList.friends.length, hasLoadedFriends);

	return {
		tabs,
		friendsList,
		search: useDebouncedUserSearch(),
		control,
		onSelectUser: onNavigateToProfile,
		bottomPadding: useBottomPadding(),
	};
}
