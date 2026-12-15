import Constants from 'expo-constants';
import { logger } from '@/shared/features/logging/logger';
import { loadScript } from '@/domains/user/domains/auth/shared/features/auth-client/lib/loadScript';
import { SIGN_IN_CANCELLED } from '@/domains/user/domains/auth/shared/features/auth-client/configs/signInConfig';

const SDK_SCRIPT = 'https://connect.facebook.net/en_US/sdk.js';
const GRAPH_VERSION = 'v21.0';

type LoginResponse = {
	status?: string;
	authResponse?: { accessToken?: string } | null;
};

type FacebookSdk = {
	init: (config: { appId: string; version: string; cookie: boolean; xfbml: boolean }) => void;
	login: (callback: (response: LoginResponse) => void, options: { scope: string }) => void;
};

const FACEBOOK_APP_ID: string | undefined =
	Constants.expoConfig?.extra?.['EXPO_PUBLIC_FACEBOOK_APP_ID'] ||
	process.env['EXPO_PUBLIC_FACEBOOK_APP_ID'];

let initialized = false;

async function loadSdk(): Promise<FacebookSdk> {
	if (!FACEBOOK_APP_ID) {
		throw new Error(
			'Facebook App ID not configured. Please set EXPO_PUBLIC_FACEBOOK_APP_ID in your .env file.',
		);
	}
	await loadScript(SDK_SCRIPT);
	const sdk = (globalThis as { FB?: FacebookSdk }).FB;
	if (!sdk) throw new Error('The Facebook SDK did not start');
	if (!initialized) {
		sdk.init({ appId: FACEBOOK_APP_ID, version: GRAPH_VERSION, cookie: false, xfbml: false });
		initialized = true;
	}
	return sdk;
}

export function initializeFacebookSDK(): void {}

export function preloadFacebookSdk(): void {
	loadSdk().catch((error: unknown) => {
		logger.warn('[OAuth] Facebook SDK not loaded:', {
			errorMessage: error instanceof Error ? error.message : String(error),
		});
	});
}

export async function signInWithFacebook(): Promise<string> {
	const sdk = await loadSdk();
	const response = await new Promise<LoginResponse>((resolve) =>
		sdk.login(resolve, { scope: 'public_profile,email' }),
	);
	const accessToken = response.authResponse?.accessToken;
	if (response.status !== 'connected' || !accessToken) throw new Error(SIGN_IN_CANCELLED);
	return accessToken;
}
