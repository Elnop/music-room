import { useEffect } from 'react';
import { AppProvidersContainer } from '@/features/shell/components/orchestrators/AppProvidersContainer';
import { useAppFontsReady } from '@/features/shell/hooks/useAppFontsReady';
import { startApp } from '@/features/shell/lib/startApp';
import { initializeSocialSignIn } from '@/domains/user/domains/auth/features/session/sessionLifecycle';
import { RootNavigator } from '@/app/RootNavigator';

startApp();

export function App() {
	const fontsReady = useAppFontsReady();

	useEffect(() => {
		initializeSocialSignIn();
	}, []);

	if (!fontsReady) return null;

	return (
		<AppProvidersContainer>
			<RootNavigator />
		</AppProvidersContainer>
	);
}
