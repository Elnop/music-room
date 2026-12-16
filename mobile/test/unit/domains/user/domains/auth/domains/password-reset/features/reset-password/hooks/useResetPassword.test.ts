import { act, renderHook } from '@testing-library/react-native';
import { useCodeInput } from '@test-support/mocks/domains/user/domains/auth/shared/features/code-input/hooks/useCodeInput';
import { useNewPassword } from '@test-support/mocks/domains/user/domains/auth/domains/password-reset/features/reset-password/hooks/useNewPassword';
import { useResetSubmission } from '@test-support/mocks/domains/user/domains/auth/domains/password-reset/features/reset-password/hooks/useResetSubmission';
import { useResetPassword } from '@/domains/user/domains/auth/domains/password-reset/features/reset-password/hooks/useResetPassword';
import type { CodeInputState } from '@/domains/user/domains/auth/shared/features/code-input/codeInputTypes';
import type {
	NewPassword,
	ResetPasswordNavigation,
	ResetSubmission,
} from '@/domains/user/domains/auth/domains/password-reset/features/reset-password/resetPasswordTypes';

jest.mock('@/domains/user/domains/auth/shared/features/code-input/hooks/useCodeInput', () =>
	require('@test-support/mocks/domains/user/domains/auth/shared/features/code-input/hooks/useCodeInput'),
);
jest.mock(
	'@/domains/user/domains/auth/domains/password-reset/features/reset-password/hooks/useNewPassword',
	() =>
		require('@test-support/mocks/domains/user/domains/auth/domains/password-reset/features/reset-password/hooks/useNewPassword'),
);
jest.mock(
	'@/domains/user/domains/auth/domains/password-reset/features/reset-password/hooks/useResetSubmission',
	() =>
		require('@test-support/mocks/domains/user/domains/auth/domains/password-reset/features/reset-password/hooks/useResetSubmission'),
);

const clearError = jest.fn();
const changeDigit = jest.fn<string | null, [number, string]>();

beforeEach(() => {
	changeDigit.mockReturnValue('123456');
	jest.mocked(useCodeInput).mockReturnValue({
		changeDigit,
		focusFirst: jest.fn(),
		isComplete: false,
	} as unknown as CodeInputState);
	jest.mocked(useNewPassword).mockReturnValue({ isFilled: false } as NewPassword);
	jest.mocked(useResetSubmission).mockReturnValue({
		isLoading: false,
		error: 'Code invalide',
		clearError,
	} as unknown as ResetSubmission);
});

describe('useResetPassword (#803)', () => {
	it('clears the error of the previous attempt when a digit of the code is edited', () => {
		const navigation = {} as ResetPasswordNavigation;
		const { result } = renderHook(() => useResetPassword('a@b.c', navigation));

		let completed: string | null = null;
		act(() => {
			completed = result.current.code.changeDigit(2, '3');
		});

		expect(clearError).toHaveBeenCalledTimes(1);
		expect(changeDigit).toHaveBeenCalledWith(2, '3');
		expect(completed).toBe('123456');
	});
});
