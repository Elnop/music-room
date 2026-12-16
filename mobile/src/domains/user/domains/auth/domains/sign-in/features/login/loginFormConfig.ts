import type { AuthFormSetup } from '@/domains/user/domains/auth/domains/sign-in/shared/features/auth-form/authFormTypes';
import type { FieldSpec } from '@/domains/user/domains/auth/shared/features/field-binding/fieldBindingTypes';

export const LOGIN_FIELDS: readonly FieldSpec<'email' | 'password'>[] = [
	{
		name: 'email',
		label: 'Email',
		placeholder: 'demo@zumik.com',
		keyboardType: 'email-address',
	},
	{
		name: 'password',
		label: 'Mot de passe',
		placeholder: 'Saisissez votre mot de passe',
		secureTextEntry: true,
	},
];

export const LOGIN_SETUP: AuthFormSetup = {
	logoSize: 150,
	footer: {
		text: 'Pas encore de compte ? ',
		link: "S'inscrire",
	},
};
