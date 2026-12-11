import type { SessionState } from '@/domains/user/domains/auth/shared/features/sign-in/types/authStateTypes';

export const SIGNED_OUT: SessionState = {
	user: null,
	accessToken: null,
	refreshToken: null,
	tokenExpiresAt: null,
	isAuthenticated: false,
	isLoading: false,
	isRefreshing: false,
};
