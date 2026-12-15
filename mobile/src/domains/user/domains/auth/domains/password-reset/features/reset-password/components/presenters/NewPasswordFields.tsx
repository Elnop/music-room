import { Input } from '@/shared/features/theme/components/Input';
import type { NewPassword } from '@/domains/user/domains/auth/domains/password-reset/features/reset-password/resetPasswordTypes';

type NewPasswordFieldsProps = {
	password: NewPassword;
	disabled: boolean;
	onEnter?: (() => void) | undefined;
};

export function NewPasswordFields({ password, disabled, onEnter }: NewPasswordFieldsProps) {
	return (
		<>
			<Input
				label="Nouveau mot de passe"
				{...password.newPassword}
				placeholder="Saisissez le nouveau mot de passe"
				secureTextEntry
				autoCapitalize="none"
				editable={!disabled}
			/>
			<Input
				label="Confirmation"
				{...password.confirmation}
				placeholder="Saisissez-le à nouveau"
				secureTextEntry
				autoCapitalize="none"
				editable={!disabled}
				onEnter={onEnter}
			/>
		</>
	);
}
