import { useFriendsList } from '@/domains/user/domains/friends/shared/features/follows/hooks/useFriendsQueries';
import { useFriendsRefresh } from '@/domains/user/domains/friends/features/friends-list/hooks/useFriendsRefresh';
import type { FriendProfile } from '@/domains/user/domains/friends/shared/features/friends-types/friendsTypes';
import type { FriendsListState } from '@/domains/user/domains/friends/features/friends-list/friendsListTypes';

const NO_FRIENDS: FriendProfile[] = [];

export function useFriendsListState(refetchPermissions: () => unknown) {
	const query = useFriendsList();
	const friends = query.data ?? NO_FRIENDS;
	const refresh = useFriendsRefresh(query.refetch, refetchPermissions);

	const friendsList: FriendsListState = {
		friends,
		isLoading: query.isPending,
		loadFailed: query.isError && friends.length === 0,
		onRetry: query.refetch,
		isRefreshing: refresh.isRefreshing,
		onRefresh: refresh.onRefresh,
	};
	return { friendsList, hasLoadedFriends: query.isSuccess };
}
