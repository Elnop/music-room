import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { showError } from '@/shared/features/theme/lib/toast';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/domains/user/domains/auth/shared/features/sign-in/types/authTypes';
import { useRegisterForm } from '@/domains/user/domains/auth/features/register/useRegisterForm';
import { useSocialSignIn } from '@/domains/user/domains/auth/shared/features/sign-in/hooks/useSocialSignIn';
import { RegisterView } from '@/domains/user/domains/auth/features/register/components/presenters/RegisterView';

type RegisterOrchestratorProps = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterContainer({ navigation }: RegisterOrchestratorProps) {
	const form = useRegisterForm(navigation);
	const social = useSocialSignIn(showError);
	const insets = useSafeAreaInsets();

	return <RegisterView form={form} social={social} bottomInset={insets.bottom} />;
}
