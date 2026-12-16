import { useEffect } from 'react';
import { useCodeInput } from '@/domains/user/domains/auth/shared/features/code-input/hooks/useCodeInput';
import { useNewPassword } from '@/domains/user/domains/auth/domains/password-reset/features/reset-password/hooks/useNewPassword';
import { useResetSubmission } from '@/domains/user/domains/auth/domains/password-reset/features/reset-password/hooks/useResetSubmission';
import type {
	ResetPassword,
	ResetPasswordNavigation,
} from '@/domains/user/domains/auth/domains/password-reset/features/reset-password/resetPasswordTypes';

export function useResetPassword(
	email: string,
	navigation: ResetPasswordNavigation,
): ResetPassword {
	const code = useCodeInput();
	const password = useNewPassword();
	const submission = useResetSubmission({ email, code, password, navigation });

	const { focusFirst } = code;
	useEffect(() => focusFirst(), [focusFirst]);

	return {
		...submission,
		code: {
			...code,
			changeDigit: (index, text) => {
				submission.clearError();
				return code.changeDigit(index, text);
			},
		},
		password,
		canSubmit: !submission.isLoading && code.isComplete && password.isFilled,
	};
}
