import { authStore } from '@/features/user/features/auth/shared/features/sign-in/authStore';

type AuthState = ReturnType<typeof authStore.getState>;

const { loadFromStorage, isTokenExpiringSoon } = authStore.getState();

export function setAuthState(state: Partial<AuthState>) {
	authStore.setState(state);
}

export function getAuthState() {
	return authStore.getState();
}

export function resetToSignedOut() {
	authStore.setState({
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
	authStore.setState({
		isAuthenticated,
		loadFromStorage: jest.fn(async () => {}),
		isTokenExpiringSoon: () => false,
	});
}
