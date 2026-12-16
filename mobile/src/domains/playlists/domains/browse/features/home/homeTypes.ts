import type {
	FriendPlaylists,
	Playlist,
} from '@/domains/playlists/shared/features/playlist/playlistTypes';

export type HomeScreen = {
	isInitialLoading: boolean;
	friendsPlaylists: FriendPlaylists[];
	friendsCount: number;
	publicPlaylists: Playlist[];
	publicLoading: boolean;
	isRefreshing: boolean;
	refresh: () => void;
	publicOpen: boolean;
	togglePublic: () => void;
	openPlaylist: (id: string) => void;
	bottomPadding: number;
};
