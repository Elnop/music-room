import type { NavigatorScreenParams } from '@react-navigation/native';
import type { EmailVerificationParams } from '@/domains/user/domains/auth/domains/sign-in/features/email-verification/emailVerificationTypes';
import type { ForgotPasswordParams } from '@/domains/user/domains/auth/domains/password-reset/features/forgot-password/forgotPasswordTypes';
import type { ResetPasswordParams } from '@/domains/user/domains/auth/domains/password-reset/features/reset-password/resetPasswordTypes';
import type { UserProfileParams } from '@/domains/user/domains/friends/features/user-profile/userProfileTypes';
import type { PlaylistDetailParams } from '@/domains/playlists/domains/editor/features/detail/types/detailScreenTypes';
import type { PlaylistFormParams } from '@/domains/playlists/domains/editor/features/playlist-form/playlistFormTypes';
import type { SearchTracksParams } from '@/domains/playlists/domains/editor/features/search-tracks/searchTracksTypes';
import type { PlaylistSharingParams } from '@/domains/playlists/domains/editor/features/sharing/sharingTypes';
import type { EventDetailParams } from '@/domains/events/features/detail/eventDetailTypes';
import type { EventFormParams } from '@/domains/events/features/event-form/types/eventFormTypes';

export type AuthStackParamList = {
	Welcome: undefined;
	Login: undefined;
	Register: undefined;
	EmailVerification: EmailVerificationParams;
	ForgotPassword: ForgotPasswordParams;
	ResetPassword: ResetPasswordParams;
	PrivacyPolicy: undefined;
};

export type PlaylistStackParamList = {
	Home: undefined;
	Playlists: undefined;
	PlaylistDetail: PlaylistDetailParams;
	CreatePlaylist: PlaylistFormParams;
	SearchTracks: SearchTracksParams;
	PlaylistSharing: PlaylistSharingParams;
};

export type EventStackParamList = {
	EventDetail: EventDetailParams;
	EventForm: EventFormParams;
	PlaylistDetail: PlaylistDetailParams;
};

export type FriendsStackParamList = {
	Friends: undefined;
	UserProfile: UserProfileParams;
	PlaylistDetail: PlaylistDetailParams;
	SearchTracks: SearchTracksParams;
};

export type ProfileStackParamList = {
	Profile: undefined;
	EditProfile: undefined;
	Settings: undefined;
	PrivacySettings: undefined;
	LinkedAccounts: undefined;
	MyDevices: undefined;
	MusicPreferences: undefined;
	PrivacyPolicy: undefined;
};

export type AppTabsParamList = {
	HomeTab: NavigatorScreenParams<PlaylistStackParamList> | undefined;
	PlaylistsTab: NavigatorScreenParams<PlaylistStackParamList> | undefined;
	SearchTab: undefined;
	FriendsTab: NavigatorScreenParams<FriendsStackParamList> | undefined;
	ProfileTab: NavigatorScreenParams<ProfileStackParamList> | undefined;
};

declare global {
	namespace ReactNavigation {
		interface RootParamList
			extends
				AppTabsParamList,
				AuthStackParamList,
				PlaylistStackParamList,
				EventStackParamList,
				FriendsStackParamList,
				ProfileStackParamList {}
	}
}
