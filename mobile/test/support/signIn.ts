import { createStore } from 'zustand';
import { registerAuthSession } from '@test-support/mocks/shared/features/backend/lib/authSession';
import type { SessionView } from '@/shared/features/backend/types/sessionTypes';
import type { UserProfile } from '@/shared/features/users/userTypes';

export function signIn(userId: string): void {
	registerAuthSession({
		store: createStore<SessionView>(() => ({
			user: { id: userId, username: userId } as UserProfile,
			accessToken: 'access',
			isAuthenticated: true,
		})),
		isTokenExpiringSoon: () => false,
		refreshAccessToken: () => Promise.resolve(true),
	});
}
