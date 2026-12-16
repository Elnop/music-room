import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { CodeInputState } from '@/domains/user/domains/auth/shared/features/code-input/codeInputTypes';
import type { FieldBinding } from '@/domains/user/domains/auth/shared/features/field-binding/fieldBindingTypes';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

export type ResetPasswordNavigation = NativeStackNavigationProp<AppRoutes, 'ResetPassword'>;

export type NewPassword = {
	newPassword: FieldBinding;
	confirmation: FieldBinding;
	validate: () => boolean;
	isFilled: boolean;
};

export type ResetSubmission = {
	submit: () => void;
	isLoading: boolean;
	error: string | null;
	resend: () => void;
	cooldown: number;
	clearError: () => void;
};

export type ResetPassword = ResetSubmission & {
	code: CodeInputState;
	password: NewPassword;
	canSubmit: boolean;
};

export type ResetRequest = {
	email: string;
	code: CodeInputState;
	password: NewPassword;
	navigation: ResetPasswordNavigation;
};

export type ResetPasswordParams = { email: string };
