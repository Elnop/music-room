import * as authApi from '@/domains/user/domains/auth/shared/features/auth-client/lib/authApi';
import { logger } from '@/shared/features/logging/logger';
import type { SessionAccess } from '@/domains/user/domains/auth/shared/features/auth-client/types/authStateTypes';

async function logoutFromBackend(accessToken: string | null): Promise<void> {
	if (!accessToken) return;
	try {
		await authApi.logout(accessToken);
	} catch (error) {
		logger.warn('Backend logout failed, continuing with local logout', error);
	}
}

export function createLogout({ set, get, writer }: SessionAccess): () => Promise<void> {
	return async () => {
		set({ isLoading: true });
		await logoutFromBackend(get().accessToken);
		await writer.endSessionLocally();
	};
}
