import { createStore } from 'zustand';
import { registerAuthSession } from '@test-support/mocks/shared/features/backend/lib/authSession';
import type { SessionUser, SessionView } from '@/shared/features/backend/types/sessionTypes';

export function signIn(userId: string, profile: Partial<SessionUser> = {}): void {
	registerAuthSession({
		store: createStore<SessionView>(() => ({
			user: { id: userId, username: userId, ...profile } as SessionUser,
			accessToken: 'access',
			isAuthenticated: true,
		})),
		isTokenExpiringSoon: () => false,
		refreshAccessToken: () => Promise.resolve(true),
	});
}
