import type { CodeInputState } from '@/domains/user/domains/auth/shared/features/code-input/codeInputTypes';

export type EmailVerification = {
	code: CodeInputState;
	changeDigit: (index: number, text: string) => void;
	verify: () => void;
	isVerifying: boolean;
	resend: () => void;
	isResending: boolean;
	cooldown: number;
	error: string | null;
	codeError: string | null;
};

export type VerificationRequest = {
	userId: string;
	email: string;
	code: CodeInputState;
	reportError: (message: string | null) => void;
};

export type EmailVerificationParams = { userId: string; email: string };
