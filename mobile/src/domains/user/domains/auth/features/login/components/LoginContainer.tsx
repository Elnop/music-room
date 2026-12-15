import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/domains/user/domains/auth/shared/features/sign-in/types/authTypes';
import { useLoginForm } from '@/domains/user/domains/auth/features/login/hooks/useLoginForm';
import { useSocialSignIn } from '@/domains/user/domains/auth/shared/features/sign-in/hooks/useSocialSignIn';
import { LoginView } from '@/domains/user/domains/auth/features/login/components/presenters/LoginView';

type LoginOrchestratorProps = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginContainer({ navigation }: LoginOrchestratorProps) {
	const form = useLoginForm(navigation);
	const social = useSocialSignIn(form.reportError);

	return <LoginView form={form} social={social} />;
}
