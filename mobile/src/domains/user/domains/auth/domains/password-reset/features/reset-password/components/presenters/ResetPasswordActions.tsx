import { StyleSheet } from 'react-native';
import { Button } from '@/shared/features/theme/components/Button';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { ErrorBox } from '@/domains/user/domains/auth/domains/password-reset/shared/features/error-box/ErrorBox';
import { ResendCodeLine } from '@/domains/user/domains/auth/domains/password-reset/features/reset-password/components/presenters/ResendCodeLine';
import type { ResetPassword } from '@/domains/user/domains/auth/domains/password-reset/features/reset-password/resetPasswordTypes';

type ResetPasswordActionsProps = {
	form: ResetPassword;
};

export function ResetPasswordActions({ form }: ResetPasswordActionsProps) {
	const { styles } = useThemedStyles(createStyles);

	return (
		<>
			{form.error && <ErrorBox message={form.error} />}
			<Button
				title="Réinitialiser le mot de passe"
				onPress={form.submit}
				loading={form.isLoading}
				disabled={!form.canSubmit}
				style={styles.button}
			/>
			<ResendCodeLine cooldown={form.cooldown} disabled={form.isLoading} onResend={form.resend} />
		</>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		button: { marginTop: theme.spacing.sm },
	});
	return styles;
}
