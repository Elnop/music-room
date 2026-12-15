import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useResetPassword } from '@/domains/user/domains/auth/domains/password-reset/features/reset-password/hooks/useResetPassword';
import { ResetPasswordView } from '@/domains/user/domains/auth/domains/password-reset/features/reset-password/components/presenters/ResetPasswordView';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

type ResetPasswordOrchestratorProps = NativeStackScreenProps<AppRoutes, 'ResetPassword'>;

export function ResetPasswordContainer({ route, navigation }: ResetPasswordOrchestratorProps) {
	const { email } = route.params;
	const form = useResetPassword(email, navigation);
	return <ResetPasswordView email={email} form={form} />;
}
