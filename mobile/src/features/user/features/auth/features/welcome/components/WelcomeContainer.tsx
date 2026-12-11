import React, { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/features/user/features/auth/authTypes';
import { getBuildLabel } from '@/shared/features/backend/deviceService';
import { openExternalUrl } from '@/shared/features/external-links/openExternalUrl';
import { showError } from '@/shared/features/theme/lib/toast';
import { useFloatingIcons } from '@/features/user/features/auth/features/welcome/useFloatingIcons';
import { WelcomeView } from '@/features/user/features/auth/features/welcome/components/presenters/WelcomeView';

type WelcomeOrchestratorProps = NativeStackScreenProps<AuthStackParamList, 'Welcome'> & {
	backendUrlField: React.ReactNode;
};

export function WelcomeContainer({ navigation, backendUrlField }: WelcomeOrchestratorProps) {
	const icons = useFloatingIcons();
	const [showServer, setShowServer] = useState(false);

	return (
		<WelcomeView
			icons={icons}
			buildLabel={getBuildLabel()}
			server={{
				shown: showServer,
				onToggle: () => setShowServer((value) => !value),
				field: backendUrlField,
			}}
			actions={{
				onStart: () => navigation.navigate('Register'),
				onLogin: () => navigation.navigate('Login'),
				onOpenPrivacyPolicy: () => navigation.navigate('PrivacyPolicy'),
				onOpenLink: (url) => openExternalUrl(url, showError),
			}}
		/>
	);
}
