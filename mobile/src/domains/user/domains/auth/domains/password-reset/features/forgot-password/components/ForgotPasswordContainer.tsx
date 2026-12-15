import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useForgotPassword } from '@/domains/user/domains/auth/domains/password-reset/features/forgot-password/hooks/useForgotPassword';
import { ForgotPasswordView } from '@/domains/user/domains/auth/domains/password-reset/features/forgot-password/components/presenters/ForgotPasswordView';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

type ForgotPasswordOrchestratorProps = NativeStackScreenProps<AppRoutes, 'ForgotPassword'>;

export function ForgotPasswordContainer({ route, navigation }: ForgotPasswordOrchestratorProps) {
	const form = useForgotPassword(route.params?.email ?? '', navigation);
	return <ForgotPasswordView form={form} />;
}
