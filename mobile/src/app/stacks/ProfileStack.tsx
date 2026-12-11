import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SettingsScreen } from '@/app/screens/SettingsScreen';
import { ProfileContainer } from '@/domains/user/domains/profile/features/profile-screen/components/ProfileContainer';
import { EditProfileContainer } from '@/domains/user/domains/profile/features/edit-profile/components/EditProfileContainer';
import { PrivacySettingsContainer } from '@/domains/user/domains/profile/features/privacy-settings/components/PrivacySettingsContainer';
import { LinkedAccountsContainer } from '@/domains/user/domains/auth/features/linked-accounts/components/LinkedAccountsContainer';
import { MusicPreferencesContainer } from '@/domains/user/domains/profile/features/music-preferences/components/MusicPreferencesContainer';
import { MyDevicesContainer } from '@/features/playback/features/control-delegation/features/my-devices/components/orchestrators/MyDevicesContainer';
import { PrivacyPolicyContainer } from '@/features/legal/components/PrivacyPolicyContainer';
import type { ProfileStackParamList } from '@/domains/user/shared/features/profile-types/profileTypes';
import { screenLayout } from '@/features/shell/screenLayout';
import { useStackOptions } from '@/features/shell/hooks/useStackOptions';
import { useShellLayout } from '@/features/shell/hooks/useShellLayout';

const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();
const layout = screenLayout(true);

const TITLED_SCREENS = [
	{ name: 'EditProfile', component: EditProfileContainer, title: 'Éditer le profil' },
	{ name: 'PrivacySettings', component: PrivacySettingsContainer, title: 'Confidentialité' },
	{ name: 'LinkedAccounts', component: LinkedAccountsContainer, title: 'Comptes liés' },
	{ name: 'MyDevices', component: MyDevicesContainer, title: 'Mes appareils' },
	{
		name: 'MusicPreferences',
		component: MusicPreferencesContainer,
		title: 'Préférences musicales',
	},
	{ name: 'Settings', component: SettingsScreen, title: 'Réglages' },
	{
		name: 'PrivacyPolicy',
		component: PrivacyPolicyContainer,
		title: 'Politique de confidentialité',
	},
] as const;

export function ProfileNavigator() {
	const stackOptions = useStackOptions();
	const { isWide } = useShellLayout();

	return (
		<ProfileStack.Navigator screenLayout={layout} screenOptions={stackOptions}>
			<ProfileStack.Screen
				name="Profile"
				component={ProfileContainer}
				options={{ title: 'Mon Profil', headerShown: !isWide }}
			/>
			{TITLED_SCREENS.map(({ name, component, title }) => (
				<ProfileStack.Screen key={name} name={name} component={component} options={{ title }} />
			))}
		</ProfileStack.Navigator>
	);
}
