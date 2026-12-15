import type { StoreApi } from 'zustand';
import type { SessionUser } from '@/shared/features/backend/types/sessionTypes';
import type { AuthSessionTokens } from '@/domains/user/domains/auth/shared/features/auth-client/types/authTypes';

export type SessionState = {
	user: SessionUser | null;
	accessToken: string | null;
	refreshToken: string | null;
	tokenExpiresAt: number | null;
	isAuthenticated: boolean;
	isLoading: boolean;
	isRefreshing: boolean;
};

export type SessionActions = {
	startSession: (user: SessionUser, session: AuthSessionTokens) => Promise<void>;
	logout: () => Promise<void>;
	refreshAccessToken: () => Promise<boolean>;
	isTokenExpiringSoon: () => boolean;
	loadFromStorage: () => Promise<void>;
	setAvatarUrl: (avatarUrl: string | null) => Promise<void>;
	setUser: (user: SessionUser) => Promise<void>;
};

export type AuthState = SessionState & SessionActions;

export type SetAuthState = StoreApi<AuthState>['setState'];
export type GetAuthState = StoreApi<AuthState>['getState'];

export type SessionWriter = {
	applySession: (user: SessionUser, session: AuthSessionTokens) => void;
	persist: () => Promise<void>;
	endSessionLocally: () => Promise<void>;
};

export type SessionAccess = {
	set: SetAuthState;
	get: GetAuthState;
	writer: SessionWriter;
};
