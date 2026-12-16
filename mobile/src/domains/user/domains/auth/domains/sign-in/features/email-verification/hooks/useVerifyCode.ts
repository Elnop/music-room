import { useState } from 'react';
import { Keyboard } from 'react-native';
import { apiErrorMessage } from '@/shared/features/backend/lib/apiErrorMessage';
import { CODE_LENGTH } from '@/domains/user/domains/auth/shared/features/code-input/codeInputConfig';
import { useVerifyEmailMutation } from '@/domains/user/domains/auth/domains/sign-in/shared/features/sign-in/hooks/useSignInMutations';
import type { VerificationRequest } from '@/domains/user/domains/auth/domains/sign-in/features/email-verification/emailVerificationTypes';

type VerifyCode = {
	verify: (fullCode?: string) => void;
	isVerifying: boolean;
	codeError: string | null;
	setCodeError: (message: string | null) => void;
};

export function useVerifyCode({ userId, code, reportError }: VerificationRequest): VerifyCode {
	const mutation = useVerifyEmailMutation();
	const [codeError, setCodeError] = useState<string | null>(null);

	function verify(fullCode = code.digits.join('')) {
		if (fullCode.length !== CODE_LENGTH) {
			setCodeError('Saisissez les 6 chiffres');
			return;
		}
		setCodeError(null);
		reportError(null);
		Keyboard.dismiss();
		mutation.mutate(
			{ userId, code: fullCode },
			{
				onError: (failure) => {
					reportError(apiErrorMessage(failure, 'Vérification impossible, réessayez'));
					code.reset();
				},
			},
		);
	}

	return { verify, isVerifying: mutation.isPending, codeError, setCodeError };
}
