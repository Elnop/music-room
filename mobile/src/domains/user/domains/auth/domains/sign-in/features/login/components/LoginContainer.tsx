import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useLoginForm } from '@/domains/user/domains/auth/domains/sign-in/features/login/hooks/useLoginForm';
import { useSocialSignIn } from '@/domains/user/domains/auth/domains/sign-in/shared/features/sign-in/hooks/useSocialSignIn';
import { LoginView } from '@/domains/user/domains/auth/domains/sign-in/features/login/components/presenters/LoginView';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

type LoginOrchestratorProps = NativeStackScreenProps<AppRoutes, 'Login'>;

export function LoginContainer({ navigation }: LoginOrchestratorProps) {
	const form = useLoginForm(navigation);
	const social = useSocialSignIn(form.reportError);

	return <LoginView form={form} social={social} />;
}
