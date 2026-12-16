import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEmailVerification } from '@/domains/user/domains/auth/domains/sign-in/features/email-verification/hooks/useEmailVerification';
import { EmailVerificationView } from '@/domains/user/domains/auth/domains/sign-in/features/email-verification/components/presenters/EmailVerificationView';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

type EmailVerificationOrchestratorProps = NativeStackScreenProps<AppRoutes, 'EmailVerification'>;

export function EmailVerificationContainer({
	route,
	navigation,
}: EmailVerificationOrchestratorProps) {
	const { userId, email } = route.params;
	const verification = useEmailVerification(userId, email);

	return (
		<EmailVerificationView
			email={email}
			verification={verification}
			onBackToLogin={() => navigation.navigate('Login')}
		/>
	);
}
