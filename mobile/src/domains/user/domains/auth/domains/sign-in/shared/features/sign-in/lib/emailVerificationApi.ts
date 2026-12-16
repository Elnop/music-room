import { postJson } from '@/domains/user/domains/auth/shared/features/auth-client/lib/postJson';
import type {
	AuthResponse,
	MessageResponse,
} from '@/domains/user/domains/auth/shared/features/auth-client/types/authTypes';

export function verifyEmail(userId: string, code: string): Promise<AuthResponse> {
	return postJson('/api/auth/verify-email', { userId, code });
}

export function resendVerificationCode(userId: string, email: string): Promise<MessageResponse> {
	return postJson('/api/auth/resend-verification', { userId, email });
}
