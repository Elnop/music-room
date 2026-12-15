import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { apiErrorMessage } from '@/shared/features/backend/lib/apiErrorMessage';
import { showError } from '@/shared/features/theme/lib/toast';
import { logger } from '@/shared/features/logging/logger';
import { registerSchema } from '@/domains/user/domains/auth/domains/sign-in/shared/features/sign-in/authSchemas';
import type { RegisterInput } from '@/domains/user/domains/auth/domains/sign-in/shared/features/sign-in/types/authInputTypes';
import type { RegisterResult } from '@/domains/user/domains/auth/shared/features/auth-client/types/authTypes';
import { useRegisterMutation } from '@/domains/user/domains/auth/domains/sign-in/shared/features/sign-in/hooks/useSignInMutations';
import { useFieldBinding } from '@/domains/user/domains/auth/domains/sign-in/shared/features/field-binding/useFieldBinding';
import type { RegisterForm } from '@/domains/user/domains/auth/domains/sign-in/features/register/registerTypes';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

type RegisterNavigation = NativeStackNavigationProp<AppRoutes, 'Register'>;

function registerCallbacks(navigation: RegisterNavigation) {
	return {
		onSuccess: (result: RegisterResult) => {
			if (result.requiresVerification) {
				navigation.navigate('EmailVerification', {
					userId: result.userId,
					email: result.email,
				});
			}
		},
		onError: (error: unknown) => {
			logger.error('[RegisterScreen] Register error:', error);
			showError(apiErrorMessage(error, 'Inscription impossible, réessayez'));
		},
	};
}

export function useRegisterForm(navigation: RegisterNavigation): RegisterForm {
	const form = useForm<RegisterInput>({
		resolver: zodResolver(registerSchema),
		defaultValues: { email: '', password: '', username: '' },
	});
	const register = useRegisterMutation();

	return {
		email: useFieldBinding(form.control, 'email'),
		username: useFieldBinding(form.control, 'username'),
		password: useFieldBinding(form.control, 'password'),
		submit: form.handleSubmit((input) => register.mutate(input, registerCallbacks(navigation))),
		isSubmitting: register.isPending,
		goToLogin: () => navigation.navigate('Login'),
	};
}
