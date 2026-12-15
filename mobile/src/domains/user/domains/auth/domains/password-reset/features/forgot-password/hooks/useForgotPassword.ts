import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { apiErrorMessage } from '@/shared/features/backend/lib/apiErrorMessage';
import { useForgotPasswordMutation } from '@/domains/user/domains/auth/domains/password-reset/shared/features/password-reset/usePasswordResetMutations';
import { useEmailField } from '@/domains/user/domains/auth/domains/password-reset/features/forgot-password/hooks/useEmailField';
import type { ForgotPassword } from '@/domains/user/domains/auth/domains/password-reset/features/forgot-password/forgotPasswordTypes';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

function sendFailure(error: Error | null): string | null {
	return error ? apiErrorMessage(error, "Impossible d'envoyer le code de réinitialisation") : null;
}

export function useForgotPassword(
	initialEmail: string,
	navigation: NativeStackNavigationProp<AppRoutes, 'ForgotPassword'>,
): ForgotPassword {
	const field = useEmailField(initialEmail);
	const mutation = useForgotPasswordMutation();

	function sendCode() {
		if (!field.validate()) return;
		mutation.mutate(field.email, {
			onSuccess: () => navigation.navigate('ResetPassword', { email: field.email }),
		});
	}

	return {
		email: field.email,
		changeEmail: field.changeEmail,
		emailError: field.emailError,
		sendCode,
		isSending: mutation.isPending,
		error: sendFailure(mutation.error),
		goToLogin: () => navigation.navigate('Login'),
	};
}
