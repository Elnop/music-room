import { useEffect, useMemo } from 'react';
import { useNavigationContainerRef } from '@react-navigation/native';
import { AuthNavigator } from '@/app/AuthNavigator';
import { AppNavigator } from '@/app/AppNavigator';
import { useIsAuthenticated } from '@/domains/user/domains/auth/features/session/useIsAuthenticated';
import {
	isSignedIn,
	loadSession,
} from '@/domains/user/domains/auth/features/session/sessionLifecycle';
import { useMusicControlEmitter } from '@/domains/playback/domains/control-delegation/features/remote-device/hooks/useMusicControlEmitter';
import { createLinking, openPendingLink } from '@/features/shell/lib/linking';
import { NavigationRootLayout } from '@/features/shell/components/orchestrators/NavigationRootLayout';
import { useAppStartup } from '@/features/shell/hooks/useAppStartup';
import { useSocketConnection } from '@/features/shell/hooks/useSocketConnection';
import type { AppTabsParamList } from '@/app/navigationTypes';

export function RootNavigator() {
	const isAuthenticated = useIsAuthenticated();
	const navigationRef = useNavigationContainerRef<AppTabsParamList>();
	const linking = useMemo(() => createLinking<AppTabsParamList>(isSignedIn), []);
	const ready = useAppStartup(loadSession);
	useSocketConnection(isAuthenticated);
	useMusicControlEmitter();

	useEffect(() => {
		if (isAuthenticated) openPendingLink(navigationRef);
	}, [isAuthenticated, navigationRef]);

	return (
		<NavigationRootLayout ready={ready} linking={linking} navigationRef={navigationRef}>
			{isAuthenticated ? <AppNavigator /> : <AuthNavigator />}
		</NavigationRootLayout>
	);
}
