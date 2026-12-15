import type { MusicGenre } from '@/shared/features/genres/genresTypes';
import type { UserProfile } from '@/shared/features/users/userTypes';

export type { UserProfile };

export type FilteredProfile = {
	id: string;
	username: string;
	displayName?: string;
	avatarUrl?: string;
	bio?: string;
	email?: string | null;
	favoriteArtist?: string;
	musicPreferences?: MusicGenre[];
	createdAt: string;
	isOwnProfile: boolean;
	isFriend: boolean;
};

export type FollowStatus = {
	isFollowing: boolean;
	isFollowedBy: boolean;
	isFriend: boolean;
	followersCount: number;
	followingCount: number;
};

export type FriendProfile = {
	id: string;
	username: string;
	displayName?: string | undefined;
	avatarUrl?: string | undefined;
};

export type RecommendedProfile = {
	id: string;
	username: string;
	displayName?: string;
	avatarUrl?: string;
	commonGenres: MusicGenre[];
	score: number;
};

export type ProfileRecommendations = {
	hasPreferences: boolean;
	profiles: RecommendedProfile[];
};

export type FriendPlaylistSummary = {
	id: string;
	name: string;
	coverUrl?: string | null;
	firstTrackCover?: string | null;
	trackCount: number;
	visibility: 'public' | 'private';
};

export type FriendListeningDevice = {
	device: { deviceId: string };
	track?: {
		id: number;
		title: string;
		artist: string;
		artworkUrl: string | null;
	} | null;
	isPlaying: boolean;
	controllable: boolean;
};
