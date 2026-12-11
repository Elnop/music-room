import { usePrivacySettingsScreen } from '@/domains/user/domains/profile/features/privacy-settings/hooks/usePrivacySettingsScreen';
import { PrivacySettingsView } from '@/domains/user/domains/profile/features/privacy-settings/components/presenters/PrivacySettingsView';

export function PrivacySettingsContainer() {
	const screen = usePrivacySettingsScreen();

	return (
		<PrivacySettingsView
			bottomPadding={screen.bottomPadding}
			isLoading={screen.isLoading}
			editing={screen.editing}
			save={screen.save}
		/>
	);
}
