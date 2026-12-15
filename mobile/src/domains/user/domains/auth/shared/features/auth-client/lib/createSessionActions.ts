import { createSessionWriter } from '@/domains/user/domains/auth/shared/features/auth-client/lib/createSessionWriter';
import { createLogout } from '@/domains/user/domains/auth/shared/features/auth-client/lib/createLogout';
import { createTokenRefresh } from '@/domains/user/domains/auth/shared/features/auth-client/lib/createTokenRefresh';
import { createStoredSessionActions } from '@/domains/user/domains/auth/shared/features/auth-client/lib/createStoredSessionActions';
import type {
	GetAuthState,
	SessionActions,
	SetAuthState,
} from '@/domains/user/domains/auth/shared/features/auth-client/types/authStateTypes';

const EXPIRY_MARGIN_MS = 5 * 60 * 1000;

export function createSessionActions(set: SetAuthState, get: GetAuthState): SessionActions {
	const writer = createSessionWriter(set, get);
	const access = { set, get, writer };
	return {
		startSession: async (user, session) => {
			writer.applySession(user, session);
			await writer.persist();
		},
		logout: createLogout(access),
		refreshAccessToken: createTokenRefresh(access),
		isTokenExpiringSoon: () => {
			const { tokenExpiresAt } = get();
			return !tokenExpiresAt || tokenExpiresAt - Date.now() < EXPIRY_MARGIN_MS;
		},
		...createStoredSessionActions(access),
	};
}
