import { apiRequest } from '@/shared/features/backend/lib/apiRequest';
import type {
	MessageResponse,
	ResendStatus,
} from '@/domains/user/domains/auth/shared/features/auth-client/types/authTypes';

export function forgotPassword(email: string): Promise<MessageResponse> {
	return apiRequest('/api/auth/forgot-password', {
		method: 'POST',
		body: JSON.stringify({ email }),
	});
}

export function resetPassword(
	email: string,
	code: string,
	newPassword: string,
): Promise<MessageResponse> {
	return apiRequest('/api/auth/reset-password', {
		method: 'POST',
		body: JSON.stringify({ email, code, newPassword }),
	});
}

export function canResendResetCode(email: string): Promise<ResendStatus> {
	return apiRequest(`/api/auth/reset-password/can-resend?email=${encodeURIComponent(email)}`, {
		method: 'GET',
	});
}
