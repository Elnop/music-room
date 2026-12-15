import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/domains/user/domains/auth/shared/features/sign-in/types/authTypes';
import { WelcomeContainer } from '@/domains/user/domains/auth/features/welcome/components/WelcomeContainer';
import { BackendUrlFieldContainer } from '@/features/shell/components/orchestrators/BackendUrlFieldContainer';

type WelcomeScreenProps = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

export function WelcomeScreen(props: WelcomeScreenProps) {
	return <WelcomeContainer {...props} backendUrlField={<BackendUrlFieldContainer />} />;
}
