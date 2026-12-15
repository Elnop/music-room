import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/domains/user/domains/auth/shared/features/sign-in/types/authTypes';
import { useForgotPassword } from '@/domains/user/domains/auth/features/forgot-password/hooks/useForgotPassword';
import { ForgotPasswordView } from '@/domains/user/domains/auth/features/forgot-password/components/presenters/ForgotPasswordView';

type ForgotPasswordOrchestratorProps = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

export function ForgotPasswordContainer({ route, navigation }: ForgotPasswordOrchestratorProps) {
	const form = useForgotPassword(route.params?.email ?? '', navigation);
	return <ForgotPasswordView form={form} />;
}
