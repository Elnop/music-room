import { createStore } from 'zustand';
import { getSession, registerAuthSession } from '@/shared/features/backend/lib/authSession';
import type { SessionView } from '@/shared/features/backend/types/sessionTypes';

describe('authSession', () => {
	it('reads signed out before the auth store registers', () => {
		expect(getSession()).toStrictEqual({ user: null, accessToken: null, isAuthenticated: false });
	});

	it('reads the registered session outside React', () => {
		const store = createStore<SessionView>(() => ({
			user: null,
			accessToken: 'token',
			isAuthenticated: true,
		}));
		registerAuthSession({
			store,
			isTokenExpiringSoon: () => false,
			refreshAccessToken: async () => true,
		});

		expect(getSession().accessToken).toBe('token');
	});
});
