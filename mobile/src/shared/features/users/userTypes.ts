export type VisibilityLevel = 'public' | 'friends_only' | 'private';

export type ProfilePrivacy = {
	userId: string;
	emailVisibility: VisibilityLevel;
	bioVisibility: VisibilityLevel;
	avatarVisibility: VisibilityLevel;
	musicPreferencesVisibility: VisibilityLevel;
	createdAt: string;
	updatedAt: string;
};

export type UpdatePrivacyData = {
	emailVisibility?: VisibilityLevel;
	bioVisibility?: VisibilityLevel;
	avatarVisibility?: VisibilityLevel;
	musicPreferencesVisibility?: VisibilityLevel;
};

type User = {
	id: string;
	email: string;
	username: string;
	avatarUrl?: string | undefined;
	createdAt: string;
};

export type UserProfile = User & {
	displayName?: string | undefined;
	bio?: string | undefined;
	favoriteArtist?: string | undefined;
	updatedAt: string;
};

export type UpdateProfileData = {
	displayName?: string;
	bio?: string;
	avatarUrl?: string;
	favoriteArtist?: string;
};

export type AvatarResponse = {
	avatarUrl: string | null;
};
