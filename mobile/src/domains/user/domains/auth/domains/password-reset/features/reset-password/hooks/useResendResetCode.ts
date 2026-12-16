import { canResendResetCode } from '@/domains/user/domains/auth/domains/password-reset/shared/features/password-reset/passwordApi';
import { showError, showSuccess } from '@/shared/features/theme/lib/toast';
import { useCountdown } from '@/domains/user/domains/auth/shared/features/countdown/useCountdown';
import type { useForgotPasswordMutation } from '@/domains/user/domains/auth/domains/password-reset/shared/features/password-reset/usePasswordResetMutations';

const RESEND_COOLDOWN_S = 60;

type ResendResetCode = {
	resend: () => Promise<void>;
	cooldown: number;
};

export function useResendResetCode(
	email: string,
	forgotPassword: ReturnType<typeof useForgotPasswordMutation>,
	onSend: () => void,
): ResendResetCode {
	const countdown = useCountdown();

	async function resend() {
		try {
			const status = await canResendResetCode(email);
			if (!status.canResend) {
				countdown.start(status.remainingSeconds);
				return;
			}
			onSend();
			await forgotPassword.mutateAsync(email);
			countdown.start(RESEND_COOLDOWN_S);
			showSuccess('Code renvoyé à votre email');
		} catch {
			showError('Échec envoi du code. Réessayez.');
		}
	}

	return { resend, cooldown: countdown.seconds };
}
