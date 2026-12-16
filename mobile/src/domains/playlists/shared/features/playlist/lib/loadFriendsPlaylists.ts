import * as playlistApi from '@/domains/playlists/shared/features/playlist/lib/playlistApi';
import * as peopleApi from '@/domains/playlists/shared/features/playlist/lib/peopleApi';
import type { FriendPlaylists } from '@/domains/playlists/shared/features/playlist/playlistTypes';

export async function loadFriendsPlaylists(): Promise<FriendPlaylists[]> {
	const friends = await peopleApi.getFriends();
	const all = await Promise.all(
		friends.map(async (friend) => {
			try {
				return { friend, playlists: await playlistApi.fetchUserPublicPlaylists(friend.id) };
			} catch {
				return { friend, playlists: [] };
			}
		}),
	);
	return all.filter((entry) => entry.playlists.length > 0);
}
