import { StyleSheet, View } from 'react-native';
import { Text } from '@/shared/features/theme/components/Text';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { IconTile } from '@/shared/features/theme/components/IconTile';
import { ProviderLinkAction } from '@/domains/user/domains/auth/features/linked-accounts/components/presenters/ProviderLinkAction';
import type { LinkedProvider } from '@/domains/user/domains/auth/shared/features/auth-client/types/authTypes';
import type {
	LinkActions,
	SignInMethod,
} from '@/domains/user/domains/auth/features/linked-accounts/linkedAccountsTypes';

type LinkedAccountRowProps = {
	method: SignInMethod;
	linked?: LinkedProvider | undefined;
	actions: LinkActions;
};

function linkStatus(linked: LinkedProvider | undefined): string {
	if (!linked) return 'Non lié';
	return linked.isPrimary ? 'Lié · Principal' : 'Lié';
}

export function LinkedAccountRow({ method, linked, actions }: LinkedAccountRowProps) {
	const { styles } = useThemedStyles(createStyles);

	return (
		<View style={styles.accountItem} testID={`linked-account-${method.type}`}>
			<IconTile icon={method.icon} size="badge" />
			<View style={styles.methodInfo}>
				<Text style={styles.rowTitle}>{method.label}</Text>
				<Text style={styles.rowStatus}>{linkStatus(linked)}</Text>
			</View>
			{method.type !== 'password' && (
				<ProviderLinkAction provider={method.type} linked={Boolean(linked)} actions={actions} />
			)}
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		accountItem: {
			flexDirection: 'row',
			alignItems: 'center',
			paddingVertical: theme.spacing.md,
		},
		methodInfo: {
			flex: 1,
		},
		rowTitle: {
			fontSize: theme.typography.sizes.lg,
			fontFamily: theme.typography.families.regular,
			color: theme.colors.text,
		},
		rowStatus: {
			fontSize: theme.typography.sizes.smd,
			color: theme.colors.textSecondary,
			marginTop: theme.spacing.xxs,
		},
	});
	return styles;
}
