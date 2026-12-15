import * as storedSession from '@/domains/user/domains/auth/shared/features/auth-client/lib/sessionStorage';
import { SIGNED_OUT } from '@/domains/user/domains/auth/shared/features/auth-client/configs/sessionConfig';
import type {
	GetAuthState,
	SessionWriter,
	SetAuthState,
} from '@/domains/user/domains/auth/shared/features/auth-client/types/authStateTypes';

export function createSessionWriter(set: SetAuthState, get: GetAuthState): SessionWriter {
	return {
		applySession: (user, session) => {
			set({
				user,
				accessToken: session.accessToken,
				refreshToken: session.refreshToken,
				tokenExpiresAt: session.expiresAt * 1000,
				isAuthenticated: true,
			});
		},
		persist: async () => {
			const { user, accessToken, refreshToken, tokenExpiresAt, isAuthenticated } = get();
			if (user && accessToken && isAuthenticated) {
				await storedSession.save({ user, accessToken, refreshToken, tokenExpiresAt });
			}
		},
		endSessionLocally: async () => {
			set(SIGNED_OUT);
			await storedSession.clear();
		},
	};
}
