import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useBottomPadding } from '@/shared/features/theme/hooks/useBottomPadding';
import type { PlanState } from '@/shared/features/subscription/subscriptionTypes';
import { apiErrorMessage } from '@/shared/features/backend/lib/apiErrorMessage';
import { showError } from '@/shared/features/theme/lib/toast';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

export function useSettingsScreen(subscription: PlanState) {
	const bottomPadding = useBottomPadding();
	const navigation = useNavigation<NativeStackNavigationProp<AppRoutes>>();

	function handleTogglePremium(premium: boolean) {
		subscription.changePlan(premium ? 'premium' : 'free', (error) =>
			showError(apiErrorMessage(error, "Impossible de changer d'offre")),
		);
	}

	return {
		bottomPadding,
		plan: subscription.plan,
		isChangingPlan: subscription.isChanging,
		handleTogglePremium,
		openPrivacyPolicy: () => navigation.navigate('PrivacyPolicy'),
	};
}
