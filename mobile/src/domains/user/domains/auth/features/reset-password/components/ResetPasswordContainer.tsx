import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/domains/user/domains/auth/shared/features/sign-in/types/authTypes';
import { useResetPassword } from '@/domains/user/domains/auth/features/reset-password/hooks/useResetPassword';
import { ResetPasswordView } from '@/domains/user/domains/auth/features/reset-password/components/presenters/ResetPasswordView';

type ResetPasswordOrchestratorProps = NativeStackScreenProps<AuthStackParamList, 'ResetPassword'>;

export function ResetPasswordContainer({ route, navigation }: ResetPasswordOrchestratorProps) {
	const { email } = route.params;
	const form = useResetPassword(email, navigation);
	return <ResetPasswordView email={email} form={form} />;
}
