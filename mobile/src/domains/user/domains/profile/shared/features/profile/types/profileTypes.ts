export type UpdateProfileData = {
	displayName?: string;
	bio?: string;
	avatarUrl?: string;
	favoriteArtist?: string;
};

export type AvatarResponse = {
	avatarUrl: string | null;
};
