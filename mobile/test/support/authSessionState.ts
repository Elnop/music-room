import type { authStore } from '@/domains/user/domains/auth/shared/features/auth-client/authStore';
import { getAuthSession } from '@test-support/mocks/shared/features/backend/lib/authSession';

type AuthStore = typeof authStore;
type AuthState = ReturnType<AuthStore['getState']>;

function store(): AuthStore {
	return getAuthSession()?.store as unknown as AuthStore;
}

const { loadFromStorage, isTokenExpiringSoon } = store().getState();

export function setAuthState(state: Partial<AuthState>) {
	store().setState(state);
}

export function getAuthState() {
	return store().getState();
}

export function resetToSignedOut() {
	store().setState({
		user: null,
		accessToken: null,
		refreshToken: null,
		tokenExpiresAt: null,
		isAuthenticated: false,
		isRefreshing: false,
		loadFromStorage,
		isTokenExpiringSoon,
	});
}

export function stubSessionRestore(isAuthenticated: boolean) {
	store().setState({
		isAuthenticated,
		loadFromStorage: jest.fn(async () => {}),
		isTokenExpiringSoon: () => false,
	});
}
