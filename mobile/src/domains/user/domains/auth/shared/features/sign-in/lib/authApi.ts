import { apiRequest } from '@/shared/features/backend/lib/apiRequest';
import { postJson } from '@/domains/user/domains/auth/shared/features/sign-in/lib/postJson';
import type {
	LoginInput,
	RegisterInput,
} from '@/domains/user/domains/auth/shared/features/sign-in/types/authInputTypes';
import type { AuthResponse } from '@/domains/user/domains/auth/shared/features/sign-in/types/authTypes';

export function register(data: RegisterInput): Promise<AuthResponse> {
	const { email, password, username, displayName } = data;
	return postJson('/api/auth/register', { email, password, username, displayName });
}

export function login({ email, password }: LoginInput): Promise<AuthResponse> {
	return postJson('/api/auth/login', { email, password });
}

export function refreshToken(refreshToken: string): Promise<AuthResponse> {
	return postJson('/api/auth/refresh', { refreshToken });
}

export async function logout(accessToken: string): Promise<void> {
	await apiRequest<void>('/api/auth/logout', {
		method: 'POST',
		headers: { Authorization: `Bearer ${accessToken}` },
	});
}
