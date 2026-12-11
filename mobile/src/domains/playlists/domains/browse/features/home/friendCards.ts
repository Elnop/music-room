import type {
	FriendPlaylists,
	Playlist,
	UserSummary,
} from '@/domains/playlists/shared/features/playlist/playlistTypes';

export function friendCards(
	friendsPlaylists: FriendPlaylists[],
): { friend: UserSummary; playlist: Playlist }[] {
	return friendsPlaylists.flatMap(({ friend, playlists }) =>
		playlists.map((playlist) => ({ friend, playlist })),
	);
}
