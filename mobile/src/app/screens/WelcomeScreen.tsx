import type { ComponentProps } from 'react';
import { WelcomeContainer } from '@/domains/user/domains/auth/features/welcome/components/WelcomeContainer';
import { BackendUrlFieldContainer } from '@/features/shell/components/orchestrators/BackendUrlFieldContainer';

type WelcomeScreenProps = Pick<ComponentProps<typeof WelcomeContainer>, 'navigation' | 'route'>;

export function WelcomeScreen(props: WelcomeScreenProps) {
	return <WelcomeContainer {...props} backendUrlField={<BackendUrlFieldContainer />} />;
}
