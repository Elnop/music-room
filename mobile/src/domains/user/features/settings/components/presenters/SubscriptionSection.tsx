import { StyleSheet, View } from 'react-native';
import { ThemedSwitch } from '@/shared/features/theme/components/ThemedSwitch';
import type { Plan } from '@/shared/features/subscription/subscriptionTypes';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import { Text } from '@/shared/features/theme/components/Text';
import { PlanSummary } from '@/domains/user/features/settings/components/presenters/PlanSummary';

type SubscriptionSectionProps = {
	plan: Plan | undefined;
	disabled: boolean;
	onTogglePremium: (premium: boolean) => void;
};

export function SubscriptionSection({ plan, disabled, onTogglePremium }: SubscriptionSectionProps) {
	const { styles } = useThemedStyles(createStyles);

	return (
		<View>
			<View style={styles.row}>
				<PlanSummary plan={plan} />
				<ThemedSwitch
					value={plan === 'premium'}
					onValueChange={onTogglePremium}
					disabled={disabled}
					accessibilityLabel="Premium"
				/>
			</View>
			<Text style={styles.note}>Simulation : aucun paiement n'est demandé.</Text>
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		row: {
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'space-between',
			gap: theme.spacing.md,
		},
		note: {
			fontSize: theme.typography.sizes.sm,
			color: theme.colors.textSecondary,
			marginTop: theme.spacing.sm,
		},
	});
	return styles;
}
