import { authStore } from '@/domains/user/domains/auth/shared/features/sign-in/authStore';
import { configureGoogleSignIn } from '@/domains/user/domains/auth/shared/features/sign-in/lib/googleSignIn';
import { initializeFacebookSDK } from '@/domains/user/domains/auth/shared/features/sign-in/lib/facebookSignIn';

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
