import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { showError } from '@/shared/features/theme/lib/toast';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useRegisterForm } from '@/domains/user/domains/auth/domains/sign-in/features/register/useRegisterForm';
import { useSocialSignIn } from '@/domains/user/domains/auth/domains/sign-in/shared/features/sign-in/hooks/useSocialSignIn';
import { RegisterView } from '@/domains/user/domains/auth/domains/sign-in/features/register/components/presenters/RegisterView';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

type RegisterOrchestratorProps = NativeStackScreenProps<AppRoutes, 'Register'>;

export function RegisterContainer({ navigation }: RegisterOrchestratorProps) {
	const form = useRegisterForm(navigation);
	const social = useSocialSignIn(showError);
	const insets = useSafeAreaInsets();

	return <RegisterView form={form} social={social} bottomInset={insets.bottom} />;
}
