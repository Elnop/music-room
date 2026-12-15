import { Button } from '@/shared/features/theme/components/Button';
import { AuthFormFrame } from '@/domains/user/domains/auth/domains/sign-in/shared/features/auth-form/components/AuthFormFrame';
import { BoundFields } from '@/domains/user/domains/auth/domains/sign-in/shared/features/bound-fields/BoundFields';
import { SocialSignInButtons } from '@/domains/user/domains/auth/domains/sign-in/shared/features/sign-in/components/SocialSignInButtons';
import type { SocialSignIn } from '@/domains/user/domains/auth/domains/sign-in/shared/features/sign-in/types/socialSignInTypes';
import { PasswordHint } from '@/domains/user/domains/auth/domains/sign-in/features/register/components/presenters/PasswordHint';
import {
	REGISTER_FIELDS,
	REGISTER_SETUP,
} from '@/domains/user/domains/auth/domains/sign-in/features/register/registerFormConfig';
import type { RegisterForm } from '@/domains/user/domains/auth/domains/sign-in/features/register/registerTypes';

type RegisterViewProps = {
	form: RegisterForm;
	social: SocialSignIn;
	bottomInset: number;
};

export function RegisterView({ form, social, bottomInset }: RegisterViewProps) {
	const isLoading = form.isSubmitting || social.isPending;

	return (
		<AuthFormFrame setup={REGISTER_SETUP} bottomInset={bottomInset} onFooterLink={form.goToLogin}>
			<BoundFields
				fields={REGISTER_FIELDS}
				bindings={form}
				onEnter={isLoading ? undefined : form.submit}
			/>
			<PasswordHint />
			<Button
				title="Créer un compte"
				onPress={form.submit}
				loading={isLoading}
				fullWidth
				variant="primary"
			/>
			<SocialSignInButtons social={social} disabled={isLoading} />
		</AuthFormFrame>
	);
}
