import React from 'react';
import { useSettingsScreen } from '@/domains/user/features/settings/useSettingsScreen';
import { SettingsView } from '@/domains/user/features/settings/components/presenters/SettingsView';
import type { PlanState } from '@/shared/features/subscription/subscriptionTypes';

type SettingsContainerProps = {
	subscription: PlanState;
	backendUrlField: React.ReactNode;
};

export function SettingsContainer({ subscription, backendUrlField }: SettingsContainerProps) {
	const { bottomPadding, plan, isChangingPlan, handleTogglePremium, openPrivacyPolicy } =
		useSettingsScreen(subscription);

	return (
		<SettingsView
			bottomPadding={bottomPadding}
			plan={plan}
			isChangingPlan={isChangingPlan}
			onTogglePremium={handleTogglePremium}
			onOpenPrivacyPolicy={openPrivacyPolicy}
			backendUrlField={backendUrlField}
		/>
	);
}
