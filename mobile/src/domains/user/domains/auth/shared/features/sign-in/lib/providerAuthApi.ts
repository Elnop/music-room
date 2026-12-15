import { postJson } from '@/domains/user/domains/auth/shared/features/sign-in/lib/postJson';
import type { AuthResponse } from '@/domains/user/domains/auth/shared/features/sign-in/types/authTypes';

export function loginWithGoogle(idToken: string): Promise<AuthResponse> {
	return postJson('/api/auth/google', { idToken });
}

export function loginWithFacebook(accessToken: string): Promise<AuthResponse> {
	return postJson('/api/auth/facebook', { accessToken });
}
