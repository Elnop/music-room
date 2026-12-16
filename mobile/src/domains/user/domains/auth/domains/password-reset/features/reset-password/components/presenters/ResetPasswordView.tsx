import { CodeInput } from '@/domains/user/domains/auth/shared/features/code-input/components/CodeInput';
import { PasswordScreenFrame } from '@/domains/user/domains/auth/domains/password-reset/shared/features/password-screen/components/PasswordScreenFrame';
import { NewPasswordFields } from '@/domains/user/domains/auth/domains/password-reset/features/reset-password/components/presenters/NewPasswordFields';
import { PasswordRequirements } from '@/domains/user/domains/auth/domains/password-reset/features/reset-password/components/presenters/PasswordRequirements';
import { ResetPasswordActions } from '@/domains/user/domains/auth/domains/password-reset/features/reset-password/components/presenters/ResetPasswordActions';
import type { ResetPassword } from '@/domains/user/domains/auth/domains/password-reset/features/reset-password/resetPasswordTypes';

type ResetPasswordViewProps = {
	email: string;
	form: ResetPassword;
};

export function ResetPasswordView({ email, form }: ResetPasswordViewProps) {
	return (
		<PasswordScreenFrame
			title="Nouveau mot de passe"
			subtitle="Saisissez le code à 6 chiffres envoyé à"
			emphasis={email}
			compactHeader
		>
			<CodeInput
				code={form.code}
				onChangeDigit={form.code.changeDigit}
				options={{ compact: true, editable: !form.isLoading }}
			/>
			<NewPasswordFields
				password={form.password}
				disabled={form.isLoading}
				onEnter={form.canSubmit ? form.submit : undefined}
			/>
			<PasswordRequirements />
			<ResetPasswordActions form={form} />
		</PasswordScreenFrame>
	);
}
