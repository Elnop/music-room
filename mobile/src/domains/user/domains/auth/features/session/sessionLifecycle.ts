import { authStore } from '@/domains/user/domains/auth/shared/features/auth-client/authStore';
import { configureGoogleSignIn } from '@/domains/user/domains/auth/shared/features/auth-client/lib/googleSignIn';
import { initializeFacebookSDK } from '@/domains/user/domains/auth/shared/features/auth-client/lib/facebookSignIn';

export function isSignedIn(): boolean {
	return authStore.getState().isAuthenticated;
}

export async function loadSession(): Promise<void> {
	await authStore.getState().loadFromStorage();
	const { isAuthenticated, isTokenExpiringSoon, refreshAccessToken } = authStore.getState();
	if (isAuthenticated && isTokenExpiringSoon()) {
		await refreshAccessToken();
	}
}

export function initializeSocialSignIn(): void {
	configureGoogleSignIn();
	initializeFacebookSDK();
}
