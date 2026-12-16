import type {
	FilteredProfile,
	FollowStatus,
	FriendPlaylistSummary,
} from '@/domains/user/domains/friends/shared/features/follows/friendsTypes';
import type { ControlError } from '@/shared/features/control-error/controlErrorTypes';

export type ProfileFollow = {
	status: FollowStatus | null;
	isLoading: boolean;
	onToggle: () => void;
};

export type ProfileListeningDevice = {
	deviceId: string;
	track: NowPlayingTrack | null;
	isPlaying: boolean;
	controllable: boolean;
};

export type ProfileListening = {
	canControlMusic: boolean;
	devices: ProfileListeningDevice[];
	isLoading: boolean;
	controlError: ControlError | null;
	onRemotePlay: (deviceId: string) => void;
	onRemotePause: (deviceId: string) => void;
};

export type ProfilePlaylists = {
	items: FriendPlaylistSummary[];
	onSelect: (playlistId: string) => void;
};

export type ViewedProfile = {
	userId: string;
	profile: FilteredProfile;
	playlists: ProfilePlaylists;
	follow: ProfileFollow;
	listening: ProfileListening;
};

export type NowPlayingTrack = {
	title: string;
	artist: string;
	artworkUrl?: string | null;
};

export type UserProfileParams = { userId: string };
