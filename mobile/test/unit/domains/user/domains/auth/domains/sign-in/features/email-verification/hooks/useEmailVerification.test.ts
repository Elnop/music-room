import { act, renderHook } from '@testing-library/react-native';
import { useCodeInput } from '@test-support/mocks/domains/user/domains/auth/shared/features/code-input/hooks/useCodeInput';
import { useVerifyCode } from '@test-support/mocks/domains/user/domains/auth/domains/sign-in/features/email-verification/hooks/useVerifyCode';
import { useResendVerification } from '@test-support/mocks/domains/user/domains/auth/domains/sign-in/features/email-verification/hooks/useResendVerification';
import { useEmailVerification } from '@/domains/user/domains/auth/domains/sign-in/features/email-verification/hooks/useEmailVerification';
import type { CodeInputState } from '@/domains/user/domains/auth/shared/features/code-input/codeInputTypes';

jest.mock('@/domains/user/domains/auth/shared/features/code-input/hooks/useCodeInput', () =>
	require('@test-support/mocks/domains/user/domains/auth/shared/features/code-input/hooks/useCodeInput'),
);
jest.mock(
	'@/domains/user/domains/auth/domains/sign-in/features/email-verification/hooks/useVerifyCode',
	() =>
		require('@test-support/mocks/domains/user/domains/auth/domains/sign-in/features/email-verification/hooks/useVerifyCode'),
);
jest.mock(
	'@/domains/user/domains/auth/domains/sign-in/features/email-verification/hooks/useResendVerification',
	() =>
		require('@test-support/mocks/domains/user/domains/auth/domains/sign-in/features/email-verification/hooks/useResendVerification'),
);

const setCodeError = jest.fn();
const changeDigit = jest.fn<string | null, [number, string]>();
let reportError: (message: string | null) => void = jest.fn();

beforeEach(() => {
	changeDigit.mockReturnValue(null);
	jest.mocked(useCodeInput).mockReturnValue({ changeDigit } as unknown as CodeInputState);
	jest.mocked(useVerifyCode).mockImplementation((request) => {
		reportError = request.reportError;
		return { verify: jest.fn(), isVerifying: false, codeError: null, setCodeError };
	});
	jest.mocked(useResendVerification).mockReturnValue({
		resend: jest.fn(),
		isResending: false,
		cooldown: 0,
	});
});

describe('useEmailVerification (#803)', () => {
	it('drops the server error and the length error as soon as a digit is edited', () => {
		const { result } = renderHook(() => useEmailVerification('user-1', 'a@b.c'));
		act(() => reportError('Code invalide'));
		expect(result.current.error).toBe('Code invalide');

		act(() => void result.current.changeDigit(0, '1'));

		expect(result.current.error).toBeNull();
		expect(setCodeError).toHaveBeenCalledWith(null);
		expect(changeDigit).toHaveBeenCalledWith(0, '1');
	});
});
