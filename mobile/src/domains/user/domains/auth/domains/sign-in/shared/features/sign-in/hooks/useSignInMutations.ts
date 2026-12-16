import { useMutation } from '@tanstack/react-query';
import * as signIn from '@/domains/user/domains/auth/domains/sign-in/shared/features/sign-in/lib/signIn';
import { resendVerificationCode } from '@/domains/user/domains/auth/domains/sign-in/shared/features/sign-in/lib/emailVerificationApi';
import type { RegisterInput } from '@/domains/user/domains/auth/domains/sign-in/shared/features/sign-in/types/authInputTypes';

export function useLoginMutation() {
	return useMutation({ mutationFn: signIn.login });
}

export function useRegisterMutation() {
	return useMutation({ mutationFn: (input: RegisterInput) => signIn.register(input) });
}

export function useVerifyEmailMutation() {
	return useMutation({
		mutationFn: ({ userId, code }: { userId: string; code: string }) =>
			signIn.verifyEmail(userId, code),
	});
}

export function useResendVerificationMutation() {
	return useMutation({
		mutationFn: ({ userId, email }: { userId: string; email: string }) =>
			resendVerificationCode(userId, email),
	});
}
