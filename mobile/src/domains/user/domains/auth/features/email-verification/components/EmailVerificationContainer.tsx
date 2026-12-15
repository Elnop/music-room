import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/domains/user/domains/auth/shared/features/sign-in/types/authTypes';
import { useEmailVerification } from '@/domains/user/domains/auth/features/email-verification/hooks/useEmailVerification';
import { EmailVerificationView } from '@/domains/user/domains/auth/features/email-verification/components/presenters/EmailVerificationView';

type EmailVerificationOrchestratorProps = NativeStackScreenProps<
	AuthStackParamList,
	'EmailVerification'
>;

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
