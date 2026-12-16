import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { PlaylistsNavigator } from '@/app/stacks/PlaylistsStack';
import { ProfileNavigator } from '@/app/stacks/ProfileStack';
import { SearchNavigator } from '@/app/stacks/SearchStack';
import { FriendsNavigator } from '@/app/stacks/FriendsStack';
import { MiniPlayerContainer } from '@/domains/playback/features/mini-player/components/MiniPlayerContainer';
import { TabBarLayout } from '@/features/shell/components/orchestrators/TabBarLayout';
import { useTabOptions } from '@/features/shell/hooks/useTabOptions';
import type { AppTabsParamList } from '@/app/navigationTypes';

const Tab = createBottomTabNavigator<AppTabsParamList>();

function tabOptions(title: string) {
	return { title, tabBarAccessibilityLabel: title, headerShown: false };
}

function renderTabBar(props: BottomTabBarProps) {
	return <TabBarLayout {...props} miniPlayer={<MiniPlayerContainer />} />;
}

export function AppTabs() {
	const { screenOptions, hiddenOnDesktop } = useTabOptions();

	return (
		<Tab.Navigator tabBar={renderTabBar} screenOptions={screenOptions}>
			<Tab.Screen name="HomeTab" options={tabOptions('Accueil')}>
				{() => <PlaylistsNavigator initialRouteName="Home" />}
			</Tab.Screen>
			<Tab.Screen name="PlaylistsTab" options={tabOptions('Playlists')}>
				{() => <PlaylistsNavigator initialRouteName="Playlists" />}
			</Tab.Screen>
			<Tab.Screen name="SearchTab" component={SearchNavigator} options={tabOptions('Recherche')} />
			<Tab.Screen name="FriendsTab" component={FriendsNavigator} options={tabOptions('Amis')} />
			<Tab.Screen
				name="ProfileTab"
				component={ProfileNavigator}
				options={{ ...tabOptions('Profil'), ...hiddenOnDesktop }}
			/>
		</Tab.Navigator>
	);
}
