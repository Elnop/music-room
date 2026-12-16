import texts from '@/domains/user/domains/auth/shared/features/auth-client/locales/en/googleSignIn.json';
import {
	GoogleSignin,
	isCancelledResponse,
	statusCodes,
} from '@react-native-google-signin/google-signin';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { logger } from '@/shared/features/logging/logger';
import { googleIosClientId } from '@/domains/user/domains/auth/shared/features/auth-client/lib/googleIosClientId';
import { SIGN_IN_CANCELLED } from '@/domains/user/domains/auth/shared/features/auth-client/configs/signInConfig';

const NO_ID_TOKEN = 'No ID token received from Google Sign-In. Please try again.';

function extractIdToken(response: unknown): string {
	if (typeof response === 'object' && response !== null) {
		const obj = response as Record<string, unknown>;
		if (typeof obj['idToken'] === 'string' && obj['idToken'].length > 0) return obj['idToken'];
		const data = obj['data'] as Record<string, unknown> | null | undefined;
		if (typeof data?.['idToken'] === 'string' && data['idToken'].length > 0) return data['idToken'];
	}
	throw new Error(NO_ID_TOKEN);
}

const WEB_CLIENT_ID =
	Constants.expoConfig?.extra?.['EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID'] ||
	process.env['EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID'];

if (!WEB_CLIENT_ID) {
	logger.warn('EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID is not defined. Google login will not work.');
}

const IOS_CLIENT_ID =
	Platform.OS === 'ios'
		? googleIosClientId(Constants.expoConfig?.extra?.['EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME'])
		: undefined;

export function configureGoogleSignIn(): void {
	GoogleSignin.configure({
		webClientId: WEB_CLIENT_ID,
		iosClientId: IOS_CLIENT_ID,
		offlineAccess: false,
	});
}

function rethrowGoogleError(error: unknown): never {
	const googleError = error as { code?: string; message?: string };

	if (
		googleError.code === statusCodes.SIGN_IN_CANCELLED ||
		googleError.message === SIGN_IN_CANCELLED
	) {
		throw new Error(SIGN_IN_CANCELLED, { cause: error });
	}
	if (googleError.code === statusCodes.IN_PROGRESS) {
		throw new Error('Sign-in already in progress', { cause: error });
	}
	if (googleError.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
		throw new Error('Google Play Services not available', { cause: error });
	}
	logger.error('[OAuth] Google Sign-In failed:', {
		errorCode: googleError.code,
		errorMessage: googleError.message,
		...(__DEV__ ? { errorType: error?.constructor?.name, fullError: error } : {}),
	});
	throw error;
}

export async function signInWithGoogle(): Promise<string> {
	if (!WEB_CLIENT_ID) {
		throw new Error(texts.notConfigured);
	}

	try {
		await GoogleSignin.hasPlayServices();
		const userInfo = await GoogleSignin.signIn();
		if (isCancelledResponse(userInfo)) throw new Error(SIGN_IN_CANCELLED);
		return extractIdToken(userInfo);
	} catch (error: unknown) {
		return rethrowGoogleError(error);
	}
}
