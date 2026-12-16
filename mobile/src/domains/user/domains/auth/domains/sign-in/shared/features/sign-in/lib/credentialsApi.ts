import { postJson } from '@/domains/user/domains/auth/shared/features/auth-client/lib/postJson';
import type {
	LoginInput,
	RegisterInput,
} from '@/domains/user/domains/auth/domains/sign-in/shared/features/sign-in/types/authInputTypes';
import type { AuthResponse } from '@/domains/user/domains/auth/shared/features/auth-client/types/authTypes';

export function register(data: RegisterInput): Promise<AuthResponse> {
	const { email, password, username, displayName } = data;
	return postJson('/api/auth/register', { email, password, username, displayName });
}

export function login({ email, password }: LoginInput): Promise<AuthResponse> {
	return postJson('/api/auth/login', { email, password });
}
