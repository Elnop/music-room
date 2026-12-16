import { useMutation } from '@tanstack/react-query';
import * as passwordApi from '@/domains/user/domains/auth/domains/password-reset/shared/features/password-reset/passwordApi';

export function useForgotPasswordMutation() {
	return useMutation({ mutationFn: (email: string) => passwordApi.forgotPassword(email) });
}

export function useResetPasswordMutation() {
	return useMutation({
		mutationFn: ({ email, code, password }: { email: string; code: string; password: string }) =>
			passwordApi.resetPassword(email, code, password),
	});
}
