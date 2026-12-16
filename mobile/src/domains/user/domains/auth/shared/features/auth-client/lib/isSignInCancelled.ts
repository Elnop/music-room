import { SIGN_IN_CANCELLED } from '@/domains/user/domains/auth/shared/features/auth-client/configs/signInConfig';

export function isSignInCancelled(error: unknown): boolean {
	return error instanceof Error && error.message === SIGN_IN_CANCELLED;
}
