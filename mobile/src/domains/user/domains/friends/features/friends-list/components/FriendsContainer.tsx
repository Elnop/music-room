import { useCallback } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFriendsListScreen } from '@/domains/user/domains/friends/features/friends-list/hooks/useFriendsListScreen';
import { FriendsListView } from '@/domains/user/domains/friends/features/friends-list/components/presenters/FriendsListView';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

type FriendsOrchestratorProps = Partial<NativeStackScreenProps<AppRoutes, 'Friends'>> & {
	onNavigateToProfile?: (userId: string) => void;
};

export function FriendsContainer({ navigation, onNavigateToProfile }: FriendsOrchestratorProps) {
	const handleSelectUser = useCallback(
		(userId: string) => {
			if (onNavigateToProfile) {
				onNavigateToProfile(userId);
			} else if (navigation) {
				navigation.navigate('UserProfile', { userId });
			}
		},
		[navigation, onNavigateToProfile],
	);

	const screen = useFriendsListScreen(handleSelectUser);

	return <FriendsListView {...screen} />;
}
