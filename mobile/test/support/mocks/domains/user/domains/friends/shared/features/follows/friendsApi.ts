import { jest } from '@jest/globals';
import type * as Real from '@/domains/user/domains/friends/shared/features/follows/friendsApi';

export const friendsApi = {
	getFriends: jest.fn<typeof Real.friendsApi.getFriends>(),
	getFollowStatus: jest.fn<typeof Real.friendsApi.getFollowStatus>(),
	followUser: jest.fn<typeof Real.friendsApi.followUser>(),
	unfollowUser: jest.fn<typeof Real.friendsApi.unfollowUser>(),
	searchUsers: jest.fn<typeof Real.friendsApi.searchUsers>(),
	getRecommendations: jest.fn<typeof Real.friendsApi.getRecommendations>(),
	getProfile: jest.fn<typeof Real.friendsApi.getProfile>(),
	getUserPublicPlaylists: jest.fn<typeof Real.friendsApi.getUserPublicPlaylists>(),
	getMyPermissions: jest.fn<typeof Real.friendsApi.getMyPermissions>(),
	grantControl: jest.fn<typeof Real.friendsApi.grantControl>(),
	revokeControl: jest.fn<typeof Real.friendsApi.revokeControl>(),
} satisfies typeof Real.friendsApi;
