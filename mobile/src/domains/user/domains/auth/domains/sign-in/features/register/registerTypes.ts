import type { FieldBinding } from '@/domains/user/domains/auth/shared/features/field-binding/fieldBindingTypes';

export type RegisterForm = {
	email: FieldBinding;
	username: FieldBinding;
	password: FieldBinding;
	submit: () => void;
	isSubmitting: boolean;
	goToLogin: () => void;
};
