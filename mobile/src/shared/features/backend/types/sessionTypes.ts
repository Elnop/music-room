import type { StoreApi } from 'zustand';

export type SessionUser = {
	id: string;
	email: string;
	username: string;
	avatarUrl?: string | undefined;
	createdAt: string;
	displayName?: string | undefined;
	bio?: string | undefined;
	favoriteArtist?: string | undefined;
	updatedAt: string;
};

export type SessionView = {
	user: SessionUser | null;
	accessToken: string | null;
	isAuthenticated: boolean;
};

export type AuthSession = {
	store: StoreApi<SessionView>;
	isTokenExpiringSoon: () => boolean;
	refreshAccessToken: () => Promise<boolean>;
	logout?: () => Promise<void>;
	setAvatarUrl?: (url: string | null) => Promise<void>;
	setUser?: (user: SessionUser) => void | Promise<void>;
};
