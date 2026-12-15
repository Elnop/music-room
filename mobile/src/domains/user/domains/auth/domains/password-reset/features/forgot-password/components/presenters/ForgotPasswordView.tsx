import texts from '@/domains/user/domains/auth/domains/password-reset/features/forgot-password/locales/fr/forgotPassword.json';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/shared/features/theme/components/Button';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { PasswordScreenFrame } from '@/domains/user/domains/auth/domains/password-reset/shared/features/password-screen/components/PasswordScreenFrame';
import { ErrorBox } from '@/domains/user/domains/auth/domains/password-reset/shared/features/error-box/ErrorBox';
import { ResetEmailInput } from '@/domains/user/domains/auth/domains/password-reset/features/forgot-password/components/presenters/ResetEmailInput';
import { RememberedPasswordLink } from '@/domains/user/domains/auth/domains/password-reset/features/forgot-password/components/presenters/RememberedPasswordLink';
import type { ForgotPassword } from '@/domains/user/domains/auth/domains/password-reset/features/forgot-password/forgotPasswordTypes';

type ForgotPasswordViewProps = {
	form: ForgotPassword;
};

export function ForgotPasswordView({ form }: ForgotPasswordViewProps) {
	const { styles } = useThemedStyles(createStyles);

	return (
		<PasswordScreenFrame title="Mot de passe oublié ?" subtitle={texts.subtitle}>
			<View style={styles.form}>
				<ResetEmailInput form={form} />
				{form.error && <ErrorBox message={form.error} />}
				<Button
					title="Envoyer le code"
					onPress={form.sendCode}
					loading={form.isSending}
					disabled={!form.email || form.isSending}
					style={styles.button}
				/>
			</View>
			<RememberedPasswordLink onPress={form.goToLogin} />
		</PasswordScreenFrame>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		form: {
			flex: 1,
		},
		button: {
			marginTop: theme.spacing.lg,
		},
	});
	return styles;
}
