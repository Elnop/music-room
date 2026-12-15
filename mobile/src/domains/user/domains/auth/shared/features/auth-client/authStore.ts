import { createStore } from 'zustand/vanilla';
import { notifySessionEnd } from '@/shared/features/backend/lib/sessionEnd';
import { registerAuthSession } from '@/shared/features/backend/lib/authSession';
import { createSessionActions } from '@/domains/user/domains/auth/shared/features/auth-client/lib/createSessionActions';
import { SIGNED_OUT } from '@/domains/user/domains/auth/shared/features/auth-client/configs/sessionConfig';
import type { AuthState } from '@/domains/user/domains/auth/shared/features/auth-client/types/authStateTypes';

export const authStore = createStore<AuthState>((set, get) => ({
	...SIGNED_OUT,
	...createSessionActions(set, get),
}));

authStore.subscribe((state, previous) => {
	if (previous.isAuthenticated && !state.isAuthenticated) notifySessionEnd();
});

registerAuthSession({
	store: authStore,
	isTokenExpiringSoon: () => authStore.getState().isTokenExpiringSoon(),
	refreshAccessToken: () => authStore.getState().refreshAccessToken(),
	logout: () => authStore.getState().logout(),
	setAvatarUrl: (url) => authStore.getState().setAvatarUrl(url),
	setUser: (user) => authStore.getState().setUser(user),
});
