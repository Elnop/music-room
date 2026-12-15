import type {
	FriendPlaylists,
	Playlist,
} from '@/domains/playlists/shared/features/playlist/playlistTypes';
import type { UserSummary } from '@/shared/features/user-summary/userSummaryTypes';

export function friendCards(
	friendsPlaylists: FriendPlaylists[],
): { friend: UserSummary; playlist: Playlist }[] {
	return friendsPlaylists.flatMap(({ friend, playlists }) =>
		playlists.map((playlist) => ({ friend, playlist })),
	);
}
