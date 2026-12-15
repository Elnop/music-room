import * as authApi from '@/domains/user/domains/auth/shared/features/auth-client/lib/authApi';
import { lastTrackStorage } from '@/shared/features/tracks/lib/lastTrackStorage';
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
		const { accessToken, user } = get();
		await logoutFromBackend(accessToken);
		await writer.endSessionLocally();
		if (user) {
			await lastTrackStorage
				.clear(user.id)
				.catch((error) => logger.warn('[lastTrackStorage] Clear failed', error));
		}
	};
}
