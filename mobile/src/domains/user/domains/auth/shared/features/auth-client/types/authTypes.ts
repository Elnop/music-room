import type { SessionUser } from '@/shared/features/backend/types/sessionTypes';
import type { RefCallback } from 'react';
import type { ViewInstance } from 'react-native';

export type OAuthProvider = 'google' | 'facebook';

export type LinkedProvider = {
	type: 'password' | OAuthProvider;
	connectedAt: string;
	isPrimary: boolean;
};

export type GoogleButtonVariant = 'form' | 'row';

export type GoogleButtonSlot = RefCallback<ViewInstance>;

export type LinkedProvidersResponse = {
	providers: LinkedProvider[];
};

export type AuthSessionTokens = {
	accessToken: string;
	refreshToken: string;
	expiresIn: number;
	expiresAt: number;
};

export type AuthResponse = {
	user: SessionUser;
	session?: AuthSessionTokens;
	requiresVerification?: boolean;
	message?: string;
};

export type MessageResponse = {
	message: string;
};

export type ResendStatus = {
	canResend: boolean;
	remainingSeconds: number;
};

export type RegisterResult =
	{ requiresVerification: true; userId: string; email: string } | { requiresVerification: false };
