export type WideProfileIdentity = {
	kind: string;
	name: string;
	username: string;
	avatarUrl?: string | undefined;
	bio?: string | undefined;
	followersCount: number;
	followingCount: number;
};
