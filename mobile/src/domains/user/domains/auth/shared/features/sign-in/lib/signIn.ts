import { ApiError } from '@/shared/features/backend/lib/ApiError';
import { logger } from '@/shared/features/logging/logger';
import { authStore } from '@/domains/user/domains/auth/shared/features/sign-in/authStore';
import type {
	LoginInput,
	RegisterInput,
} from '@/domains/user/domains/auth/shared/features/sign-in/types/authInputTypes';
import type {
	AuthResponse,
	OAuthProvider,
	RegisterResult,
} from '@/domains/user/domains/auth/shared/features/sign-in/types/authTypes';
import * as authApi from '@/domains/user/domains/auth/shared/features/sign-in/lib/authApi';
import * as providerAuthApi from '@/domains/user/domains/auth/shared/features/sign-in/lib/providerAuthApi';
import * as emailVerificationApi from '@/domains/user/domains/auth/shared/features/sign-in/lib/emailVerificationApi';
import { signInWithGoogle } from '@/domains/user/domains/auth/shared/features/sign-in/lib/googleSignIn';
import { signInWithFacebook } from '@/domains/user/domains/auth/shared/features/sign-in/lib/facebookSignIn';
import { isSignInCancelled } from '@/domains/user/domains/auth/shared/features/sign-in/lib/isSignInCancelled';

async function open(response: AuthResponse): Promise<void> {
	if (!response.session) throw new Error('The backend did not return a session');
	await authStore.getState().startSession(response.user, response.session);
}

export async function login(input: LoginInput): Promise<void> {
	const response = await authApi.login(input);
	if (response.session) await open(response);
}

export async function register(input: RegisterInput): Promise<RegisterResult> {
	const response = await authApi.register(input);
	if (response.requiresVerification) {
		return { requiresVerification: true, userId: response.user.id, email: input.email };
	}
	await open(response);
	return { requiresVerification: false };
}

export async function verifyEmail(userId: string, code: string): Promise<void> {
	await open(await emailVerificationApi.verifyEmail(userId, code));
}

const NATIVE_SIGN_IN = { google: signInWithGoogle, facebook: signInWithFacebook };
const BACKEND_SIGN_IN = {
	google: providerAuthApi.loginWithGoogle,
	facebook: providerAuthApi.loginWithFacebook,
};

export async function signInWithProvider(provider: OAuthProvider): Promise<void> {
	try {
		const token = await NATIVE_SIGN_IN[provider]();
		await open(await BACKEND_SIGN_IN[provider](token));
	} catch (error) {
		if (!isSignInCancelled(error)) {
			logger.error(`[AuthStore] ${provider} sign-in failed:`, {
				errorType: error?.constructor?.name,
				isApiError: error instanceof ApiError,
				errorMessage: error instanceof Error ? error.message : 'Unknown error',
				errorCode: error instanceof ApiError ? error.code : undefined,
				...(__DEV__ && error instanceof ApiError ? { errorDetails: error.details } : {}),
			});
		}
		throw error;
	}
}
