import { apiRequest } from '@/shared/features/backend/lib/apiRequest';
import { postJson } from '@/domains/user/domains/auth/shared/features/auth-client/lib/postJson';
import type { AuthResponse } from '@/domains/user/domains/auth/shared/features/auth-client/types/authTypes';

export function refreshToken(refreshToken: string): Promise<AuthResponse> {
	return postJson('/api/auth/refresh', { refreshToken });
}

export async function logout(accessToken: string): Promise<void> {
	await apiRequest<void>('/api/auth/logout', {
		method: 'POST',
		headers: { Authorization: `Bearer ${accessToken}` },
	});
}
